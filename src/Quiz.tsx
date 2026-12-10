import { useCallback, useEffect, useRef, useState } from 'react';
import { CHARACTERS, UNI, type Character } from './data/characters';
import { Portrait } from './art/Sprite';
import { audio } from './audio';
import { applyQuizResult, markDailyQuiz } from './progress';
import { seededRand } from './rng';
import type { Save } from './storage';

type Kind = 'who' | 'quote' | 'work';

interface Question {
  kind: Kind;
  character: Character;
  options: string[];
  answer: string;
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

const TOTAL = 10;
const ROUND_TIME = 12;
const MAX_LIVES = 3;

const buzz = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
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

function makeQuestions(count: number, rand: () => number = Math.random): Question[] {
  const pool = shuffle(CHARACTERS, rand);
  const picked = pool.slice(0, Math.min(count, pool.length));
  const kinds: Kind[] = ['who', 'quote', 'who', 'work', 'who', 'quote', 'who', 'work', 'quote', 'who'];
  return picked.map((ch, i) => {
    const kind = kinds[i % kinds.length];
    if (kind === 'work') {
      const answer = ch.work;
      const allWorks = [...new Set(CHARACTERS.map((c) => c.work))].filter((w) => w !== answer);
      const options = shuffle([answer, ...sample(allWorks, 3, rand)], rand);
      return { kind, character: ch, options, answer };
    }
    const answer = ch.zh;
    const sameU = CHARACTERS.filter((c) => c.u === ch.u && c.id !== ch.id).map((c) => c.zh);
    const others = CHARACTERS.filter((c) => c.u !== ch.u).map((c) => c.zh);
    const distractors = shuffle([...shuffle(sameU, rand), ...shuffle(others, rand)], rand).filter((n) => n !== answer).slice(0, 3);
    const options = shuffle([answer, ...distractors], rand);
    return { kind, character: ch, options, answer };
  });
}

export function Quiz({ profile, onProfile, onBack, dailyKey, dailySeed }: QuizProps) {
  const isDaily = !!dailyKey;
  const total = isDaily ? 5 : TOTAL;
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>('intro');
  const [questions, setQuestions] = useState<Question[]>(() => makeQuestions(isDaily ? 5 : TOTAL, isDaily && dailySeed != null ? seededRand(dailySeed) : Math.random));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const q = questions[index];
  const timerRef = useRef<number | null>(null);
  const nextRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  const timeRef = useRef(timeLeft);
  timeRef.current = timeLeft;
  const indexRef = useRef(index);
  indexRef.current = index;
  const questionsRef = useRef(questions);
  questionsRef.current = questions;
  const S = useRef({ score: 0, streak: 0, bestStreak: 0, lives: MAX_LIVES, correctCount: 0, answers: [] as Answer[] });

  const clearTimers = useCallback(() => {
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    if (nextRef.current) { window.clearTimeout(nextRef.current); nextRef.current = null; }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const finish = useCallback((finalScore: number, finalBestStreak: number, rounds: number, correct: number) => {
    clearTimers();
    setPhase('result');
    onProfile((p) => ({
      ...p,
      progress: (() => {
        const next = applyQuizResult(p.progress, { score: finalScore, streak: finalBestStreak, rounds, correct });
        if (isDaily && dailyKey) {
          return { ...next, daily: markDailyQuiz(next.daily, dailyKey) };
        }
        return next;
      })(),
    }));
  }, [clearTimers, onProfile, isDaily, dailyKey]);

  const advance = useCallback((nextIndex: number) => {
    const s = S.current;
    if (nextIndex >= total || s.lives <= 0) {
      finish(s.score, s.bestStreak, s.answers.length, s.correctCount);
      return;
    }
    setIndex(nextIndex);
    setPicked(null);
    pickedRef.current = null;
    setTimeLeft(ROUND_TIME);
    timeRef.current = ROUND_TIME;
  }, [finish]);

  const commitAnswer = useCallback((option: string | null) => {
    if (phaseRef.current !== 'play' || pickedRef.current !== null) return;
    const curQ = questionsRef.current[indexRef.current];
    if (!curQ) return;
    clearTimers();
    const ok = option === curQ.answer;
    const shownPick = option ?? '__timeout__';
    setPicked(shownPick);
    pickedRef.current = shownPick;

    // mark character as seen (encountered)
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

    const gained = ok ? 100 + Math.ceil(timeRef.current) * 5 + Math.min(S.current.streak, 5) * 20 : 0;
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

    nextRef.current = window.setTimeout(() => {
      advance(indexRef.current + 1);
    }, ok ? 900 : 1400);
  }, [advance, clearTimers, onProfile]);

  // per-question countdown
  useEffect(() => {
    if (phase !== 'play' || picked !== null) return;
    timerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.25) {
          if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
          // schedule timeout commit outside of this setState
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
  }, [phase, picked, index, commitAnswer]);

  const start = () => {
    clearTimers();
    const qs = makeQuestions(total, isDaily && dailySeed != null ? seededRand(dailySeed) : Math.random);
    S.current = { score: 0, streak: 0, bestStreak: 0, lives: MAX_LIVES, correctCount: 0, answers: [] };
    questionsRef.current = qs;
    indexRef.current = 0;
    pickedRef.current = null;
    timeRef.current = ROUND_TIME;
    setQuestions(qs);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setLives(MAX_LIVES);
    setCorrectCount(0);
    setAnswers([]);
    setTimeLeft(ROUND_TIME);
    setPhase('play');
    audio.unlock();
  };

  const timePct = Math.max(0, Math.min(1, timeLeft / ROUND_TIME));
  const accent = q ? UNI[q.character.u].color : '#c8283a';
  const glow = q ? UNI[q.character.u].glow : '#ff5a5a';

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
              {Array.from({ length: MAX_LIVES }).map((_, i) => (
                <span key={i} className={i < lives ? 'life on' : 'life off'}>●</span>
              ))}
            </span>
            <span className="stat"><b>{index + 1}</b>/{total}</span>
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
                : <>红房间里有七十张面孔。有人从幕后走出来，有人只留下一句台词。<br />你能认出他们是谁吗？</>}
            </p>
            <div className="found-row" style={{ marginTop: 0 }}>
              <span className="tag">{total} 道题</span>
              <span className="tag">每题 {ROUND_TIME} 秒</span>
              <span className="tag">3 次失误出局</span>
              <span className="tag">连对加分</span>
            </div>
            {(profile.progress.quiz?.bestScore ?? 0) > 0 && (
              <p style={{ marginTop: 10, fontSize: '.85rem', opacity: .8 }}>
                最高分 {(profile.progress.quiz?.bestScore ?? 0)} · 最长连对 {(profile.progress.quiz?.bestStreak ?? 0)}
              </p>
            )}
            <div className="row">
              <button className="btn" onClick={onBack}>返回</button>
              <button className="btn primary" onClick={start}>{isDaily ? '开始今日指认' : '开始指认'}</button>
            </div>
          </div>
        )}

        {phase === 'play' && q && (
          <div className="quiz-card" key={index}>
            <div className="quiz-qhead">
              <div className="eyebrow">
                {q.kind === 'who' && '这是谁？'}
                {q.kind === 'quote' && '这句台词属于谁？'}
                {q.kind === 'work' && '这个角色出自哪部作品？'}
              </div>
              <div className="quiz-round">第 {index + 1} / {TOTAL} 题</div>
            </div>

            <div className="quiz-main">
              <div className="quiz-portrait" style={{ borderColor: UNI[q.character.u].color }}>
                <Portrait id={q.character.id} className="art" />
              </div>

              <div className="quiz-question">
                {q.kind === 'quote' && <blockquote className="quiz-quote">“{q.character.line}”</blockquote>}
                {q.kind === 'work' && (
                  <div className="quiz-namehint">
                    <div className="quiz-namehint-zh">{q.character.zh}</div>
                    <div className="quiz-namehint-en">{q.character.en}</div>
                  </div>
                )}
                {q.kind === 'who' && (
                  <div className="quiz-namehint">
                    <div className="quiz-namehint-en" style={{ fontSize: '.95rem', opacity: .72 }}>
                      {UNI[q.character.u].zh} · {UNI[q.character.u].en}
                    </div>
                  </div>
                )}

                <div className="quiz-options">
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
                  <div className={`quiz-feedback ${picked === q.answer ? 'ok' : 'bad'}`}>
                    {picked === '__timeout__' ? '时间到了。' : picked === q.answer ? '指认正确。' : '指认错误。'}
                    {' '}答案是 <b>{q.answer}</b>
                    <span className="quiz-feedback-sub"> —— {q.character.zh} · {q.character.work}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div className="panel quiz-result">
            <div className="eyebrow">{isDaily ? 'DAILY CASE CLOSED' : 'CASE CLOSED'}</div>
            <h2>{correctCount >= Math.ceil(total * 0.8) ? '档案清晰' : correctCount >= Math.ceil(total * 0.5) ? '仍有疑点' : '迷失在红房间'}</h2>
            <p>
              得分 <b style={{ color: '#ffd9a8', fontSize: '1.3em' }}>{score}</b>
              <br />
              <span style={{ fontSize: '.85em', opacity: 0.8 }}>
                答对 {correctCount} / {answers.length} · 最长连对 {bestStreak}
              </span>
            </p>
            {(profile.progress.quiz?.bestScore ?? 0) > 0 && (
              <div className="carry-note">历史最高分 {Math.max((profile.progress.quiz?.bestScore ?? 0), score)}</div>
            )}

            {answers.length > 0 && (
              <div className="quiz-review">
                {answers.map((a, i) => (
                  <div key={i} className={`quiz-review-row ${a.ok ? 'ok' : 'bad'}`}>
                    <span className="quiz-review-mark">{a.ok ? '●' : '○'}</span>
                    <span className="quiz-review-name">{a.q.character.zh}</span>
                    <span className="quiz-review-sub">{a.q.kind === 'work' ? a.q.character.work : a.q.character.en}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="row">
              <button className="btn" onClick={onBack}>返回</button>
              <button className="btn primary" onClick={start}>再来一次</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
