import { useCallback, useEffect, useRef, useState } from 'react';
import { CHARACTERS, UNI, type Character } from './data/characters';
import { Portrait } from './art/Sprite';
import { audio } from './audio';
import { applyQuizResult, dailyQuizDoneOn, markDailyQuiz, quizBest, quizBestStreak } from './progress';
import { addCredits, addRecent } from './storage';
import { calcModeReward } from './data/economy';
import { dateKey } from './daily';
import { ShareCard } from './ShareCard';
import { seededRand } from './rng';
import { dailyResultShareText } from './dailyShare';
import type { Save } from './storage';

export type Kind = 'who' | 'quote' | 'work' | 'pick-line';
export type ModeId = 'classic' | 'abyss' | 'flash' | 'silent' | 'marathon';

interface ModeDef {
  id: ModeId;
  label: string;
  sub: string;
  desc: string;
  total: number;        // questions (Infinity-like handled by big number for flash)
  roundTime: number;    // per-question seconds (0 = no per-question timer)
  globalTime: number;   // total seconds (0 = no global timer)
  lives: number;
  /** 静默俱乐部：全程不给面孔，只凭文字线索 */
  noFace?: boolean;
}

export const QUIZ_MODES: ModeDef[] = [
  { id: 'classic', label: '经典', sub: '10 题 · 12 秒', desc: '10 道题，3 条命，稳稳指认。', total: 10, roundTime: 12, globalTime: 0, lives: 3 },
  { id: 'flash',   label: '闪电', sub: '60 秒快答',   desc: '60 秒内答尽可能多，3 条命，手要快。', total: 999, roundTime: 0, globalTime: 60, lives: 3 },
  { id: 'abyss',   label: '深渊', sub: '20 题 · 10 秒', desc: '20 道题，只有 2 条命，没有余裕。', total: 20, roundTime: 10, globalTime: 0, lives: 2 },
  { id: 'silent',  label: '静默俱乐部', sub: '12 题 · 看不见脸', desc: '幕布遮住面孔：只凭台词与出处指认，12 道题、3 条命。', total: 12, roundTime: 15, globalTime: 0, lives: 3, noFace: true },
  { id: 'marathon', label: '马拉松', sub: '30 题 · 8 秒', desc: '30 道题，每题 8 秒，2 条命——看你能撑到第几题。', total: 30, roundTime: 8, globalTime: 0, lives: 2 },
];

const MODE_MAP: Record<ModeId, ModeDef> = Object.fromEntries(QUIZ_MODES.map((m) => [m.id, m])) as Record<ModeId, ModeDef>;

export interface Question {
  kind: Kind;
  character: Character;
  options: string[];
  answer: string;
  // For display
  prompt: string;       // the main prompt text (quote or work name) when applicable
}

interface QuizProps {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  onBack: () => void;
  dailyKey?: string;
  dailySeed?: number;
}

interface Answer {
  q: Question;
  picked: string | null;
  ok: boolean;
}

/** 每日指认的通过线：5 题里至少答对 3 题 */
const DAILY_QUIZ_PASS = 3;

const buzz = (ms: number | number[]) => {
  try { navigator.vibrate?.(ms); } catch { /* unsupported */ }
};

function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sample<T>(arr: T[], n: number, rand: () => number = Math.random): T[] {
  return shuffle(arr, rand).slice(0, n);
}

function pickKind(i: number, mode: ModeId, rand: () => number): Kind {
  // 静默俱乐部：只出文字类题目
  if (mode === 'silent') {
    const bag: Kind[] = ['quote', 'work', 'pick-line', 'quote', 'work', 'pick-line'];
    return bag[i % bag.length];
  }
  // A balanced, deterministic-ish mix per index.
  const bag: Kind[] = mode === 'abyss'
    ? ['quote', 'pick-line', 'who', 'work', 'quote', 'pick-line', 'who', 'quote', 'work', 'pick-line']
    : ['who', 'quote', 'work', 'pick-line', 'who', 'quote', 'who', 'pick-line', 'work', 'who'];
  // add a little randomness so it doesn't feel patterned
  const base = bag[i % bag.length];
  if (rand() < 0.18) {
    const alt: Kind[] = ['who', 'quote', 'work', 'pick-line'];
    return alt[Math.floor(rand() * alt.length)];
  }
  return base;
}

function makeQuestion(ch: Character, kind: Kind, rand: () => number): Question {
  if (kind === 'work') {
    const answer = ch.work;
    const allWorks = [...new Set(CHARACTERS.map((c) => c.work))].filter((w) => w !== answer);
    const options = shuffle([answer, ...sample(allWorks, 3, rand)], rand);
    return { kind, character: ch, options, answer, prompt: ch.zh };
  }
  if (kind === 'pick-line') {
    const answer = ch.line;
    const others = CHARACTERS.filter((c) => c.id !== ch.id).map((c) => c.line);
    const options = shuffle([answer, ...sample(others, 3, rand)], rand);
    return { kind, character: ch, options, answer, prompt: ch.zh };
  }
  // who / quote: answer is character name
  const answer = ch.zh;
  const sameU = CHARACTERS.filter((c) => c.u === ch.u && c.id !== ch.id).map((c) => c.zh);
  const others = CHARACTERS.filter((c) => c.u !== ch.u).map((c) => c.zh);
  const distractors = shuffle([...shuffle(sameU, rand), ...shuffle(others, rand)], rand).filter((n) => n !== answer).slice(0, 3);
  const options = shuffle([answer, ...distractors], rand);
  return { kind, character: ch, options, answer, prompt: kind === 'quote' ? ch.line : ch.zh };
}

export function makeQuestions(count: number, rand: () => number, mode: ModeId): Question[] {
  // For large counts (flash), cycle through shuffled pools.
  const out: Question[] = [];
  let pool = shuffle(CHARACTERS, rand);
  let pi = 0;
  for (let i = 0; i < count; i++) {
    if (pi >= pool.length) { pool = shuffle(CHARACTERS, rand); pi = 0; }
    const ch = pool[pi++];
    const kind = pickKind(i, mode, rand);
    out.push(makeQuestion(ch, kind, rand));
  }
  return out;
}

export function Quiz({ profile, onProfile, onBack, dailyKey, dailySeed }: QuizProps) {
  const isDaily = !!dailyKey;
  const [mode, setMode] = useState<ModeId>('classic');
  const activeMode: ModeDef = isDaily
    ? { id: 'classic', label: '每日', sub: '5 题', desc: '今日档案', total: 5, roundTime: 12, globalTime: 0, lives: 3 }
    : MODE_MAP[mode];

  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>('intro');
  const [questions, setQuestions] = useState<Question[]>(() => makeQuestions(5, isDaily && dailySeed != null ? seededRand(dailySeed) : Math.random, 'classic'));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [globalLeft, setGlobalLeft] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [sharing, setSharing] = useState(false);
  const [visibilityPaused, setVisibilityPaused] = useState(false);

  const q = questions[index];
  const timerRef = useRef<number | null>(null);
  const globalRef = useRef<number | null>(null);
  const nextRef = useRef<number | null>(null);
  const nextDueRef = useRef(0);
  const pausedAdvanceRemainingRef = useRef(0);
  const visibilityPausedRef = useRef(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  const timeRef = useRef(timeLeft);
  timeRef.current = timeLeft;
  const globalTimeRef = useRef(globalLeft);
  globalTimeRef.current = globalLeft;
  const indexRef = useRef(index);
  indexRef.current = index;
  const questionsRef = useRef(questions);
  questionsRef.current = questions;
  const modeRef = useRef(activeMode);
  modeRef.current = activeMode;
  const S = useRef({ score: 0, streak: 0, bestStreak: 0, lives: 3, correctCount: 0, answers: [] as Answer[] });

  const clearTimers = useCallback(() => {
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    if (globalRef.current) { window.clearInterval(globalRef.current); globalRef.current = null; }
    if (nextRef.current) { window.clearTimeout(nextRef.current); nextRef.current = null; }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);


  const finish = useCallback((finalScore: number, finalBestStreak: number, rounds: number, correct: number) => {
    if (phaseRef.current === 'result') return;
    phaseRef.current = 'result';
    clearTimers();
    setPhase('result');
    onProfile((p) => {
      const today = dailyKey ?? dateKey();
      const isNewBest = finalScore > quizBest(p.progress.quiz);
      const alreadyDoneDaily = isDaily && dailyQuizDoneOn(p.progress.daily, today);
      const reward = calcModeReward({ isNewBest, isDaily, alreadyDoneDaily });
      const progress = (() => {
        const next = applyQuizResult(p.progress, {
          score: finalScore,
          streak: finalBestStreak,
          rounds,
          correct,
          mode: isDaily ? 'daily' : modeRef.current.id,
        });
        // 每日指认：答对 3 题以上才算完成（避免 0 分也把「今日指认」点亮）
        if (isDaily && dailyKey && correct >= DAILY_QUIZ_PASS) {
          return { ...next, daily: markDailyQuiz(next.daily, dailyKey) };
        }
        return next;
      })();
      const modeLabel = isDaily ? '每日指认' : MODE_MAP[modeRef.current.id]?.label ?? '档案指认';
      return addRecent(
        addCredits({ ...p, progress }, reward),
        {
          kind: 'quiz',
          title: `${modeLabel} · ${correct} / ${rounds} 题`,
          sub: `KIND OF FILE · ${isDaily ? 'DAILY' : modeRef.current.id.toUpperCase()}`,
          score: finalScore,
          lines: [`答对 ${correct} / ${rounds}`, `最长连对 ×${finalBestStreak}`],
          date: today,
        },
      );
    });
  }, [clearTimers, onProfile, isDaily, dailyKey]);

  const advance = useCallback((nextIndex: number) => {
    const s = S.current;
    const m = modeRef.current;
    if (nextIndex >= m.total || s.lives <= 0 || nextIndex >= questionsRef.current.length) {
      finish(s.score, s.bestStreak, s.answers.length, s.correctCount);
      return;
    }
    setIndex(nextIndex);
    indexRef.current = nextIndex;
    setPicked(null);
    pickedRef.current = null;
    if (m.roundTime > 0) {
      setTimeLeft(m.roundTime);
      timeRef.current = m.roundTime;
    }
  }, [finish]);

  /**
   * Answer feedback is intentionally visible briefly, then the next prompt advances
   * automatically. Also expose this action to the player: the old UI disabled every
   * option after an answer but gave no indication that the game was waiting to advance.
   * Keep the ref guard so a manual click and the queued timeout can never advance twice.
   */
  const advanceAnswered = useCallback(() => {
    if (phaseRef.current !== 'play' || pickedRef.current === null) return;
    if (nextRef.current !== null) {
      window.clearTimeout(nextRef.current);
      nextRef.current = null;
    }
    if (S.current.lives <= 0) {
      finish(S.current.score, S.current.bestStreak, S.current.answers.length, S.current.correctCount);
      return;
    }
    advance(indexRef.current + 1);
  }, [advance, finish]);

  const queueAdvance = useCallback((delay: number) => {
    if (nextRef.current !== null) window.clearTimeout(nextRef.current);
    nextDueRef.current = Date.now() + delay;
    nextRef.current = window.setTimeout(() => {
      nextRef.current = null;
      nextDueRef.current = 0;
      advanceAnswered();
    }, delay);
  }, [advanceAnswered]);

  // Freeze clocks and feedback transitions while the app is backgrounded.
  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.visibilityState === 'hidden';
      if (hidden && !visibilityPausedRef.current) {
        visibilityPausedRef.current = true;
        setVisibilityPaused(true);
        pausedAdvanceRemainingRef.current = nextRef.current !== null
          ? Math.max(0, nextDueRef.current - Date.now()) : 0;
        clearTimers();
      } else if (!hidden && visibilityPausedRef.current) {
        visibilityPausedRef.current = false;
        setVisibilityPaused(false);
        if (phaseRef.current === 'play' && pickedRef.current !== null) {
          queueAdvance(pausedAdvanceRemainingRef.current || 1);
          pausedAdvanceRemainingRef.current = 0;
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [clearTimers, queueAdvance]);

  const commitAnswer = useCallback((option: string | null) => {
    if (phaseRef.current !== 'play' || visibilityPausedRef.current || pickedRef.current !== null) return;
    const curQ = questionsRef.current[indexRef.current];
    if (!curQ) return;
    // stop per-question timer (global keeps running in flash)
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    if (nextRef.current) { window.clearTimeout(nextRef.current); nextRef.current = null; }

    const ok = option === curQ.answer;
    const shownPick = option ?? '__timeout__';
    setPicked(shownPick);
    pickedRef.current = shownPick;

    // mark character as seen
    onProfile((p) => {
      if (p.seen[curQ.character.id]) return p;
      return { ...p, seen: { ...p.seen, [curQ.character.id]: 1 } };
    });

    if (ok) {
      audio.match(Math.min(S.current.streak + 1, 8));
      buzz(S.current.streak >= 3 ? [10, 20, 18] : 12);
    } else {
      audio.fail();
      buzz([15, 40, 15]);
    }

    const m = modeRef.current;
    const timeBonus = m.roundTime > 0 ? Math.ceil(timeRef.current) * 5 : 0;
    const gained = ok ? 100 + timeBonus + Math.min(S.current.streak, 5) * 20 : 0;
    S.current.score += gained;
    S.current.streak = ok ? S.current.streak + 1 : 0;
    S.current.bestStreak = Math.max(S.current.bestStreak, S.current.streak);
    S.current.lives = ok ? S.current.lives : S.current.lives - 1;
    S.current.correctCount += ok ? 1 : 0;
    S.current.answers = [...S.current.answers, { q: curQ, picked: option, ok }];

    setScore(S.current.score);
    setStreak(S.current.streak);
    setBestStreak(S.current.bestStreak);
    setLives(S.current.lives);
    setCorrectCount(S.current.correctCount);
    setAnswers(S.current.answers);

    const delay = ok ? 1100 : 1500;
    queueAdvance(delay);
  }, [queueAdvance, clearTimers, finish, onProfile]);

  // per-question countdown (classic/abyss/daily)
  useEffect(() => {
    if (phase !== 'play' || picked !== null || visibilityPaused) return;
    const m = modeRef.current;
    if (m.roundTime <= 0) return;
    timerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.25) {
          if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
          window.setTimeout(() => commitAnswer(null), 0);
          return 0;
        }
        const nt = +(t - 0.25).toFixed(2);
        timeRef.current = nt;
        return nt;
      });
    }, 250);
    return () => {
      if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    };
  }, [phase, picked, index, commitAnswer, visibilityPaused]);

  // global countdown (flash)
  useEffect(() => {
    if (phase !== 'play' || visibilityPaused) return;
    const m = modeRef.current;
    if (m.globalTime <= 0) return;
    globalRef.current = window.setInterval(() => {
      setGlobalLeft((t) => {
        if (t <= 0.25) {
          if (globalRef.current) { window.clearInterval(globalRef.current); globalRef.current = null; }
          window.setTimeout(() => {
            if (phaseRef.current === 'play') {
              finish(S.current.score, S.current.bestStreak, S.current.answers.length, S.current.correctCount);
            }
          }, 0);
          return 0;
        }
        const nt = +(t - 0.25).toFixed(2);
        globalTimeRef.current = nt;
        return nt;
      });
    }, 250);
    return () => {
      if (globalRef.current) { window.clearInterval(globalRef.current); globalRef.current = null; }
    };
  }, [phase, finish, visibilityPaused]);

  const start = (m: ModeDef = activeMode) => {
    clearTimers();
    const rand = isDaily && dailySeed != null ? seededRand(dailySeed) : Math.random;
    // 闪电模式每题最少约 0.75 秒（答对后的停顿），60 秒内最多答 80 题；备 120 题避免题库提前用完
    const count = isDaily ? 5 : (m.id === 'flash' ? 120 : m.total);
    const qs = makeQuestions(count, rand, isDaily ? 'classic' : m.id);
    S.current = { score: 0, streak: 0, bestStreak: 0, lives: m.lives, correctCount: 0, answers: [] };
    questionsRef.current = qs;
    indexRef.current = 0;
    pickedRef.current = null;
    timeRef.current = m.roundTime;
    globalTimeRef.current = m.globalTime;
    setQuestions(qs);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setLives(m.lives);
    setCorrectCount(0);
    setAnswers([]);
    setTimeLeft(m.roundTime);
    setGlobalLeft(m.globalTime);
    phaseRef.current = 'play';
    setPhase('play');
    audio.unlock();
  };

  const m = activeMode;
  const perQ = m.roundTime > 0;
  const isFlash = !isDaily && m.id === 'flash';
  const timePct = perQ ? Math.max(0, Math.min(1, timeLeft / m.roundTime)) : (m.globalTime > 0 ? Math.max(0, Math.min(1, globalLeft / m.globalTime)) : 1);
  const accent = q ? UNI[q.character.u].color : '#c8283a';
  const glow = q ? UNI[q.character.u].glow : '#ff5a5a';

  const kindLabel = (k: Kind) => {
    if (k === 'who') return '这是谁？';
    if (k === 'quote') return '这句台词属于谁？';
    if (k === 'work') return '这个角色出自哪部作品？';
    return '哪句是TA的台词？';
  };

  const showPortrait = !q || (!activeMode.noFace && q.kind !== 'quote');
  // 静默俱乐部里，'pick-line' 会直接暴露答案，因此只给 quote / work 补上台词做线索
  const showQuote = q?.kind === 'quote' || (!!activeMode.noFace && q?.kind === 'work');
  const showNameHint = q?.kind === 'work' || q?.kind === 'pick-line';
  const showWorkHint = q?.kind === 'who';

  return (
    <div className="screen quiz-screen" style={{ ['--accent' as string]: accent, ['--glow' as string]: glow }}>
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>← 返回</button>
        <h2>{isDaily ? '每日指认' : '档案指认'}</h2>
        <div style={{ flex: 1 }} />
        {phase === 'play' && (
          <div className="quiz-hud">
            <span className="stat">分 <b>{score}</b></span>
            <span className="stat">连对 <b>{streak}</b></span>
            <span className="stat quiz-lives" aria-label={`剩余 ${lives} 条命`}>
              {Array.from({ length: m.lives }).map((_, i) => (
                <span key={i} className={i < lives ? 'life on' : 'life off'}>●</span>
              ))}
            </span>
            <span className="stat"><b>{isFlash ? correctCount : index + 1}</b>/{isFlash ? `∞ · ${Math.ceil(globalLeft)}s` : m.total}</span>
          </div>
        )}
      </div>

      {phase === 'play' && (
        <div className="timewrap">
          <div className={'timebar' + (timePct < 0.2 ? ' low' : '')}>
            <i style={{ width: timePct * 100 + '%' }} />
          </div>
        </div>
      )}

      <div className="quiz-body">
        {phase === 'intro' && (
          <div className="panel quiz-intro">
            <div className="eyebrow">{isDaily ? `DAILY CASE · ${dailyKey}` : 'CASE FILE · IDENTIFICATION'}</div>
            <h2>{isDaily ? '每日指认' : '档案指认'}</h2>
            <p>
              {isDaily
                ? '今天的档案已经摆在桌上。五张面孔，五个问题，只有今天这一轮。'
                : <>红房间里有 {CHARACTERS.length} 张面孔。有人从幕后走出来，有人只留下一句台词。<br />你能认出他们是谁吗？</>}
            </p>

            {!isDaily && (
              <div className="memory-sizes quiz-modes">
                {QUIZ_MODES.map((opt) => (
                  <button
                    key={opt.id}
                    className={'memory-size' + (opt.id === mode ? ' on' : '')}
                    onClick={() => setMode(opt.id)}
                  >
                    <div className="memory-size-label">{opt.label}</div>
                    <div className="memory-size-sub">{opt.sub}</div>
                  </button>
                ))}
              </div>
            )}

            <div className="found-row" style={{ marginTop: 12 }}>
              <span className="tag">{isDaily ? '5 道题' : `${m.total === 999 ? '60 秒' : `${m.total} 道题`}`}</span>
              <span className="tag">{m.roundTime > 0 ? `每题 ${m.roundTime} 秒` : '全局 60 秒'}</span>
              <span className="tag">{m.lives} 次失误出局</span>
              <span className="tag">连对加分</span>
            </div>
            {!isDaily && <p className="quiz-mode-desc">{m.desc}</p>}

            {quizBest(profile.progress.quiz, isDaily ? 'daily' : mode) > 0 && (
              <p style={{ marginTop: 10, fontSize: '.85rem', opacity: .8 }}>
                本模式最高分 {quizBest(profile.progress.quiz, isDaily ? 'daily' : mode)} · 本模式最长连对 {quizBestStreak(profile.progress.quiz, isDaily ? 'daily' : mode)}
              </p>
            )}
            <div className="row">
              <button className="btn" onClick={onBack}>返回</button>
              <button className="btn primary" onClick={() => start(m)}>{isDaily ? '开始今日指认' : '开始指认'}</button>
            </div>
          </div>
        )}

        {visibilityPaused && phase === 'play' && <div className="pause-banner" role="status">已暂停 · 回到游戏即可继续</div>}
      {phase === 'play' && q && (
          <div className="quiz-card" key={`${index}-${q.character.id}-${q.kind}`}>
            <div className="quiz-qhead">
              <div className="eyebrow">{kindLabel(q.kind)}</div>
              <div className="quiz-round">{isFlash ? `已答对 ${correctCount}` : `第 ${index + 1} / ${m.total} 题`}</div>
            </div>

            <div className="quiz-main">
              <div className={'quiz-portrait' + (!showPortrait && picked === null ? ' is-mystery' : '')} style={{ borderColor: UNI[q.character.u].color }}>
                {showPortrait || picked !== null ? (
                  <Portrait id={q.character.id} className="art" />
                ) : (
                  <div className="quiz-mystery">
                    <Portrait id={q.character.id} className="art quiz-mystery-art" />
                    <div className="quiz-mystery-veil">
                      <span>?</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="quiz-question">
                {showQuote && <blockquote className="quiz-quote">“{q.character.line}”</blockquote>}
                {showNameHint && (
                  <div className="quiz-namehint">
                    <div className="quiz-namehint-zh">{q.character.zh}</div>
                    <div className="quiz-namehint-en">{q.character.en}</div>
                  </div>
                )}
                {showWorkHint && (
                  <div className="quiz-namehint">
                    <div className="quiz-namehint-en" style={{ fontSize: '.95rem', opacity: .72 }}>
                      {UNI[q.character.u].zh} · {q.character.work}
                    </div>
                  </div>
                )}

                <div className={'quiz-options' + (q.kind === 'pick-line' ? ' is-lines' : '')}>
                  {q.options.map((opt) => {
                    const isCorrect = opt === q.answer;
                    const isPicked = picked === opt;
                    const show = picked !== null;
                    let cls = 'quiz-opt';
                    if (show && isCorrect) cls += ' correct';
                    else if (show && isPicked && !isCorrect) cls += ' wrong';
                    else if (show) cls += ' dim';
                    return (
                      <button
                        key={opt}
                        className={cls}
                        disabled={picked !== null}
                        onClick={() => commitAnswer(opt)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {picked !== null && (
                  <>
                    <div className={`quiz-feedback ${picked === q.answer ? 'ok' : 'bad'}`} aria-live="polite">
                      {picked === '__timeout__' ? '时间到了。' : picked === q.answer ? '指认正确。' : '指认错误。'}
                      {q.kind === 'pick-line'
                        ? <><span className="quiz-feedback-sub"> —— {q.character.zh} 的台词是：</span><div className="quiz-feedback-line">“{q.answer}”</div></>
                        : <>{' '}答案：<b>{q.answer}</b><span className="quiz-feedback-sub"> —— {q.character.zh} · {q.character.work}</span></>}
                    </div>
                    <div className="quiz-next-row">
                      <span className="quiz-next-hint">即将自动进入下一题</span>
                      <button className="btn sm primary" onClick={advanceAnswered} autoFocus>
                        {S.current.lives <= 0 || index + 1 >= m.total ? '查看结果' : '下一题 →'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div className="panel quiz-result">
            <div className="eyebrow">{isDaily ? 'DAILY CASE CLOSED' : 'CASE CLOSED'}</div>
            <h2>{correctCount >= Math.ceil(Math.max(1, answers.length) * 0.8) ? '档案清晰' : correctCount >= Math.ceil(Math.max(1, answers.length) * 0.5) ? '仍有疑点' : '迷失在红房间'}</h2>
            <p>
              得分 <b style={{ color: '#ffd9a8', fontSize: '1.3em' }}>{score}</b>
              <br />
              <span style={{ fontSize: '.85em', opacity: 0.8 }}>
                答对 {correctCount} / {answers.length} · 最长连对 {bestStreak}
                {!isDaily && m.id === 'flash' ? ' · 闪电模式' : ''}
                {!isDaily && m.id === 'abyss' ? ' · 深渊模式' : ''}
              </span>
            </p>
            {isDaily && correctCount < DAILY_QUIZ_PASS && (
              <div className="carry-note">答对 {DAILY_QUIZ_PASS} 题以上才算完成今日指认（这次不计入）。</div>
            )}
            {quizBest(profile.progress.quiz, isDaily ? 'daily' : m.id) > 0 && (
              <div className="carry-note">本模式最高分 {Math.max(quizBest(profile.progress.quiz, isDaily ? 'daily' : m.id), score)}</div>
            )}

            {answers.length > 0 && (
              <div className="quiz-review">
                {answers.map((a, i) => (
                  <div key={i} className={`quiz-review-row ${a.ok ? 'ok' : 'bad'}`}>
                    <span className="quiz-review-mark">{a.ok ? '●' : '○'}</span>
                    <span className="quiz-review-name">{a.q.character.zh}</span>
                    <span className="quiz-review-sub">{a.q.kind === 'work' ? a.q.character.work : a.q.kind === 'pick-line' ? '台词辨认' : a.q.character.en}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="row">
              <button className="btn" onClick={onBack}>返回</button>
              <button className="btn" onClick={() => setSharing(true)}>分享战绩</button>
              <button className="btn primary" onClick={() => start(m)}>再来一次</button>
            </div>
          </div>
        )}
      </div>
      {sharing && (
        <ShareCard
          info={{
            kind: 'quiz',
            title: isDaily ? '每日指认' : m.label,
            subtitle: 'CASE FILE · IDENTIFICATION',
            score,
            lines: [`答对 ${correctCount} / ${answers.length} 题`, `最长连对 ×${bestStreak}`, `模式：${isDaily ? '每日' : m.label}`],
            date: dailyKey ?? dateKey(),
            shareText: isDaily ? dailyResultShareText({ date: dailyKey ?? dateKey(), mode: 'quiz', score }) : undefined,
          }}
          onClose={() => setSharing(false)}
        />
      )}
    </div>
  );
}
