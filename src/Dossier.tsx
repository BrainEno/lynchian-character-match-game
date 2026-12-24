import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAR_MAP } from './data/characters';
import { Portrait } from './art/Sprite';
import { SpriteCameo } from './art/SpriteCameo';
import { SPRITE_MAP, hasSprite } from './data/sprites';
import {
  TICKET_SYMBOL,
  calcModeReward,
  getSpriteCost,
  isSpriteUnlocked,
  nextRedeemTarget,
} from './data/economy';
import { audio } from './audio';
import { applyDossierResult, dailyDossierDoneOn, markDailyDossier } from './progress';
import { dateKey } from './daily';
import { hashSeed, seededRand } from './rng';
import { buildRound, shouldFinishRound, type ClueKind, type Round } from './dossier/logic';
import type { Save } from './storage';
import { addCredits, addRecent } from './storage';
import { ShareCard } from './ShareCard';
import { dailyResultShareText } from './dailyShare';

/**
 * 一桩命案 · DOSSIER
 *
 * 每一轮给出三张「证据」（同一条作品线里的三位角色）+ 一句线索，
 * 玩家把对的证据推给库珀（点它）。点错扣时间、断连击。
 *
 * 与另外三个玩法互补：连连看考配对直觉，翻牌考记忆，档案指认考识别，
 * 这里考「用线索定位人」——把角色当成案卷来读。
 */

export type DossierMode = 'case' | 'marathon';

interface ModeDef {
  id: DossierMode;
  label: string;
  sub: string;
  desc: string;
  roundLimit: number;
  /** 整局时限（秒）；0 表示不设整局限时 */
  clock: number;
  /** 每轮时限（秒）；0 表示不设 */
  roundClock: number;
}

const MODES: ModeDef[] = [
  {
    id: 'case',
    label: '一桩命案',
    sub: '8 轮 · 60 秒',
    desc: '八轮推理，共用 60 秒。点错扣 5 秒，时间归零即结不了案。',
    roundLimit: 8,
    clock: 60,
    roundClock: 0,
  },
  {
    id: 'marathon',
    label: '长夜马拉松',
    sub: '无尽 · 每轮 12 秒',
    desc: '没有终点。每轮 12 秒，答错不结束但会越来越紧。',
    roundLimit: Infinity,
    clock: 0,
    roundClock: 12,
  },
];

interface Props {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  onBack: () => void;
  dailyKey?: string;
  dailySeed?: number;
}

const KIND_LABEL: Record<ClueKind, string> = {
  line: '档案摘录',
  work: '出处',
  scene: '现场',
};

const buzz = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* iOS Safari 没有 vibrate，静默跳过 */
  }
};

export function Dossier({ profile, onProfile, onBack, dailyKey, dailySeed }: Props) {
  const isDaily = !!dailyKey;
  // 每日案卷固定用「一桩命案」规则，保证同一天所有人同题同难度
  const [modeId, setModeId] = useState<DossierMode>('case');
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [seed] = useState(() => dailySeed ?? hashSeed(`dossier:${Date.now()}`));
  const randRef = useRef<() => number>(seededRand(seed));
  const usedRef = useRef(new Set<string>());
  const [round, setRound] = useState<Round | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [clock, setClock] = useState(60);
  const [roundClock, setRoundClock] = useState(0);
  const [reveal, setReveal] = useState<{ pick: string; ok: boolean } | null>(null);
  const [hintOn, setHintOn] = useState(false);
  const [hintsLeft, setHintsLeft] = useState(3);
  /** 马拉松模式：三次失误收工；一桩命案由整局时钟负责 */
  const [lives, setLives] = useState(3);
  const [sharing, setSharing] = useState(false);
  const [earnedCredits, setEarnedCredits] = useState(0);
  const timers = useRef<number[]>([]);
  const lockRef = useRef(false);
  const pendingAdvanceRef = useRef<(() => void) | null>(null);
  /** 已走完的轮数（用 ref 计数，避免在 setState 更新器里做副作用） */
  const roundNoRef = useRef(0);
  /** 本页第几局（普通对局「再来一桩」时换题，避免每次都是同一组题） */
  const runCountRef = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach((i) => clearTimeout(i)), []);

  const limit = mode.roundLimit;
  const finished = phase === 'done';
  const won = correct >= Math.min(4, limit);

  const correctRef = useRef(0);
  const finish = useCallback(() => {
    timers.current.forEach((i) => clearTimeout(i));
    timers.current = [];
    pendingAdvanceRef.current = null;
    setPhase('done');
    if (correctRef.current >= Math.min(4, mode.roundLimit)) audio.win();
    else audio.lose();
  }, [mode.roundLimit]);

  const nextRound = useCallback(() => {
    const r = buildRound(randRef.current, usedRef.current);
    if (!r) {
      finish();
      return;
    }
    setRound(r);
    setReveal(null);
    setHintOn(false);
    setRoundClock(mode.roundClock);
    lockRef.current = false;
  }, [finish, mode.roundClock]);

  /** 记一轮结束（答对 / 答错 / 超时），然后换下一轮或收工 */
  const advance = useCallback(
    (_wonRound: boolean, missed = false) => {
      // 马拉松：三次失误收工
      const nextLives = missed && mode.roundClock ? Math.max(0, lives - 1) : lives;
      if (missed && mode.roundClock) setLives(nextLives);
      roundNoRef.current += 1;
      setIndex(roundNoRef.current);
      pendingAdvanceRef.current = null;
      if (shouldFinishRound({ roundClock: mode.roundClock, lives: nextLives, roundsDone: roundNoRef.current, limit })) finish();
      else nextRound();
    },
    [limit, finish, nextRound, mode.roundClock, lives],
  );

  const scheduleAdvance = useCallback(
    (wonRound: boolean, missed: boolean, ms: number) => {
      timers.current.forEach((i) => clearTimeout(i));
      timers.current = [];
      const runNext = () => {
        if (pendingAdvanceRef.current !== runNext) return;
        pendingAdvanceRef.current = null;
        advance(wonRound, missed);
      };
      pendingAdvanceRef.current = runNext;
      later(runNext, ms);
    },
    [advance, later],
  );

  const skipReveal = useCallback(() => {
    const fn = pendingAdvanceRef.current;
    if (!fn) return;
    timers.current.forEach((i) => clearTimeout(i));
    timers.current = [];
    fn();
  }, []);

  const start = () => {
    runCountRef.current += 1;
    // 每局换一个种子（普通对局），每日案卷仍然固定用当天种子，保证所有人同题
    randRef.current = seededRand(seed + 7 + (isDaily ? 0 : runCountRef.current));
    usedRef.current = new Set();
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrect(0);
    correctRef.current = 0;
    setIndex(0);
    setHintsLeft(3);
    setLives(mode.roundClock ? 3 : 0);
    roundNoRef.current = 0;
    setClock(mode.clock || 0);
    setPhase('play');
    nextRound();
  };

  // 整局限时（一桩命案）：揭示角色档案期间暂停倒计时，给玩家充裕时间阅读台词与出处
  useEffect(() => {
    if (phase !== 'play' || !mode.clock || reveal) return;
    const step = 100;
    const id = window.setInterval(() => {
      setClock((v) => Math.max(0, v - step / 1000));
    }, step);
    return () => clearInterval(id);
  }, [phase, mode.clock, reveal]);

  const clockRef = useRef(clock);
  clockRef.current = clock;
  useEffect(() => {
    if (phase === 'play' && mode.clock && clockRef.current <= 0) finish();
  }, [clock, phase, mode.clock, finish]);

  // 每轮限时（马拉松）
  useEffect(() => {
    if (phase !== 'play' || !mode.roundClock || !round || reveal) return;
    const step = 100;
    const id = window.setInterval(() => {
      setRoundClock((v) => Math.max(0, v - step / 1000));
    }, step);
    return () => clearInterval(id);
  }, [phase, mode.roundClock, round, reveal]);

  // 轮次超时：按答错处理，然后继续下一轮
  useEffect(() => {
    if (phase !== 'play' || !mode.roundClock || !round || reveal || roundClock > 0) return;
    setReveal({ pick: '', ok: false });
    setStreak(0);
    audio.warn();
    buzz(40);
    scheduleAdvance(false, true, 2600);
  }, [phase, mode.roundClock, round, reveal, roundClock, scheduleAdvance]);

  const pick = (id: string) => {
    if (phase !== 'play' || !round || reveal || lockRef.current) return;
    lockRef.current = true;
    const ok = id === round.answer;
    setReveal({ pick: id, ok });
    if (ok) {
      const gain = 100 + streak * 25;
      setScore((v) => v + gain);
      setCorrect((c) => c + 1);
      correctRef.current += 1;
      const n = streak + 1;
      setStreak(n);
      setBestStreak((b) => Math.max(b, n));
      audio.match(Math.min(n + 1, 8));
      buzz([8, 18, 10]);
    } else {
      setStreak(0);
      setScore((v) => Math.max(0, v - 25));
      if (mode.clock) setClock((v) => Math.max(0.1, v - 5));
      audio.fail();
      buzz(50);
    }
    onProfile((p) => ({ ...p, seen: { ...p.seen, [round.answer]: (p.seen[round.answer] ?? 0) + 1 } }));
    const showCameo = ok && hasSprite(round.answer) && isSpriteUnlocked(round.answer, profile.unlockedSprites);
    const dwellMs = ok ? (showCameo ? 4200 : 2800) : 3200;
    scheduleAdvance(ok, !ok, dwellMs);
  };

  const spendHint = () => {
    if (!round || hintOn || phase !== 'play' || reveal || hintsLeft <= 0) return;
    setHintOn(true);
    setHintsLeft((n) => n - 1);
    setScore((v) => Math.max(0, v - 30));
    audio.hint();
  };

  // 结算：只记一次
  const savedRef = useRef(false);
  useEffect(() => {
    if (phase !== 'done' || savedRef.current) return;
    savedRef.current = true;
    const today = dailyKey ?? dateKey();
    onProfile((p) => {
      const isNewBest = score > (p.progress.dossier?.bestScore ?? 0);
      const alreadyDoneDaily = dailyDossierDoneOn(p.progress.daily, today);
      const reward = calcModeReward({ isNewBest, isDaily, alreadyDoneDaily });
      setEarnedCredits(reward);
      const progress = applyDossierResult(p.progress, { won, score, streak: bestStreak, rounds: index, correct });
      const daily = won && isDaily ? markDailyDossier(progress.daily, today) : progress.daily;
      return addRecent(
        addCredits({ ...p, progress: { ...progress, daily } }, reward),
        {
          kind: 'dossier',
          title: `${isDaily ? '每日案卷' : mode.label} · ${correct} / ${Math.min(index, Number.isFinite(limit) ? limit : index)}`,
          sub: 'DOSSIER · 一桩命案',
          score,
          lines: [`答对 ${correct} 题 · 最佳连击 ×${bestStreak}`, won ? '已结案' : '悬案未破'],
          date: today,
        },
      );
    });
  }, [phase, correct, limit, score, bestStreak, index, onProfile, won, isDaily, dailyKey, mode.label]);

  const cards = useMemo(() => (round ? round.clues.map((id) => CHAR_MAP[id]).filter(Boolean) : []), [round]);
  const stats = profile.progress.dossier;

  return (
    <div className="screen dossier">
      <div className="hud">
        <button className="btn sm" onClick={onBack} aria-label="返回">
          <span className="hud-back-full">← 离开</span>
          <span className="hud-back-short">←</span>
        </button>
        <div className="lvname">
          <span className="lvname-id">{isDaily ? '每日案卷' : '一桩命案'}</span>
          <span className="lvname-sep"> · </span>
          <span className="lvname-zh">{mode.label}</span>
        </div>
        <div className="hud-spacer" />
        <div className="stat">
          <span className="stat-label">得分 </span>
          <b>{score}</b>
        </div>
        <div className="stat">
          <span className="stat-label">连击 </span>
          <b>×{streak}</b>
        </div>
        {phase === 'play' && mode.roundClock > 0 && (
          <div className="stat quiz-lives" aria-label={`剩余 ${lives} 次机会`}>
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i} className={i < lives ? 'life on' : 'life off'}>●</span>
            ))}
          </div>
        )}
        <div className={'stat stat-time' + (!mode.clock && !mode.roundClock ? ' hide' : '')}>
          <b>{mode.clock ? clock.toFixed(0) : roundClock.toFixed(1)}s</b>
        </div>
      </div>

      {phase === 'intro' && (
        <div className="dossier-intro">
          <div className="eyebrow">DOSSIER · 一桩命案</div>
          <h2>三条证据，一个人</h2>
          <p>每轮三张同作品的档案卡，外加一条线索。把对的卡推给库珀——点它。点错扣时间，也会断掉连击。</p>
          <div className="dossier-modes">
            {MODES.map((m) => (
              <button
                key={m.id}
                className={'btn' + (m.id === modeId ? ' primary' : '')}
                onClick={() => setModeId(m.id)}
                disabled={isDaily}
              >
                {m.label}
                <span className="btn-sub">{m.sub}</span>
              </button>
            ))}
          </div>
          <p className="dossier-desc">{mode.desc}</p>
          <div className="row">
            <button className="btn primary" onClick={start}>
              开始调查
            </button>
            <button className="btn" onClick={onBack}>
              返回
            </button>
          </div>
          <p className="dossier-meta">
            档案库：最高分 {stats.bestScore} · 最长连击 ×{stats.bestStreak} · 已结案 {stats.wins} 次
          </p>
        </div>
      )}

      {phase === 'play' && round && !finished && (
        <div className="dossier-play">
          {Number.isFinite(limit) && (
            <div className="dossier-progress" aria-label={`第 ${Math.min(index + 1, limit)} 轮`}>
              {Array.from({ length: layoutSteps(limit) }, (_, i) => (
                <i key={i} className={i < index ? 'on' : i === index ? 'now' : ''} />
              ))}
            </div>
          )}
          {!Number.isFinite(limit) && (
            <div className="dossier-progress endless" aria-label={`第 ${index + 1} 轮`}>
              <i className="on" />
              <i className="on" />
              <i className="now" />
            </div>
          )}
          <div className="sr-live" role="status" aria-live="polite">
            {reveal ? (reveal.ok ? '指认正确' : `指认错误，答案是 ${CHAR_MAP[round.answer]?.zh ?? ''}`) : ''}
          </div>
          <div className="dossier-brief">
            <span className="dossier-kind">{KIND_LABEL[round.kind]}</span>
            <p>{round.prompt}</p>
          </div>
          {hintOn && <div className="dossier-hint">{round.hint}</div>}
          <div className="dossier-clues">
            {cards.map((c) => {
              const picked = reveal?.pick === c.id;
              const isAnswer = !!reveal && c.id === round.answer;
              return (
                <button
                  key={c.id}
                  className={['dossier-card', reveal ? (picked ? (reveal.ok ? 'ok' : 'bad') : isAnswer ? 'answer' : 'dim') : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => pick(c.id)}
                  aria-label={c.zh}
                  disabled={!!reveal}
                >
                  <span className="dossier-seal">{charCode(c.id)}</span>
                  <Portrait id={c.id} className="art" />
                  <span className="dossier-name">{reveal && isAnswer ? c.zh : '???'}</span>
                </button>
              );
            })}
          </div>
          {reveal && CHAR_MAP[round.answer] && (
            <div className={'dossier-reveal' + (reveal.ok ? ' ok' : ' bad') + (reveal.ok && hasSprite(round.answer) ? ' has-cameo' : '')}>
              <div className="dossier-reveal-body">
                <div className="dossier-reveal-head">
                  <strong>{CHAR_MAP[round.answer].zh}</strong>
                  <span className="dossier-reveal-work">{CHAR_MAP[round.answer].work}</span>
                  <button className="btn sm primary" onClick={skipReveal}>
                    下一轮 →
                  </button>
                </div>
                <p className="dossier-reveal-line">“{CHAR_MAP[round.answer].line}”</p>
                {reveal.ok && hasSprite(round.answer) && (
                  isSpriteUnlocked(round.answer, profile.unlockedSprites) ? (
                    <div className="dossier-cameo-strip" aria-label={`${CHAR_MAP[round.answer].zh} ${SPRITE_MAP[round.answer].caption}`}>
                      <SpriteCameo
                        id={round.answer}
                        variant={SPRITE_MAP[round.answer].motion}
                        size={92}
                        playKey={index}
                        loop
                      />
                      <span className="dossier-cameo-cap">{SPRITE_MAP[round.answer].caption}</span>
                    </div>
                  ) : (
                    <div className="dossier-reveal-locked-cameo">
                      已解锁档案 · 收藏馆 {TICKET_SYMBOL} {getSpriteCost(round.answer)} 可兑换专属红幕演出
                    </div>
                  )
                )}
              </div>
            </div>
          )}
          <div className="dossier-actions">
            <button className="btn sm" onClick={spendHint} disabled={hintOn || hintsLeft <= 0 || !!reveal}>
              直觉 <span className="n">{hintsLeft}</span>
            </button>
            <span className="dossier-tip">{reveal ? "可稍作停顿回味角色，或点「下一轮」立即继续" : "点一张卡，就把它推给答案"}</span>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="dossier-done">
          <div className="eyebrow">CASE CLOSED · 案卷归档</div>
          <h2>{won ? '结案' : '悬案'}</h2>
          <div className="dossier-score">{score}</div>
          <p>
            答对 {correct} / {Math.min(index, Number.isFinite(limit) ? limit : index)} · 最佳连击 ×{bestStreak}
          </p>
          {earnedCredits > 0 && (() => {
            const target = nextRedeemTarget(profile.credits, profile.seen, profile.unlockedSprites);
            return (
              <div className="settle-ticket-box">
                <div className="settle-ticket-gain">
                  <span className="ticket-mark">{TICKET_SYMBOL}</span>
                  <b>+{earnedCredits}</b>
                  <span className="settle-ticket-bal">当前 {profile.credits}</span>
                </div>
                {target && (
                  <div className="settle-ticket-goal">
                    <div className="settle-ticket-bar">
                      <i style={{ width: `${Math.round(target.progress * 100)}%` }} />
                    </div>
                    <span>
                      {target.missing === 0
                        ? `可前往收藏馆兑换「${target.zh}」红幕演出`
                        : `距离兑换「${target.zh}」红幕演出还差 ${TICKET_SYMBOL} ${target.missing}`}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
          <div className="row">
            <button className="btn" onClick={() => setSharing(true)}>
              分享战绩
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setPhase('intro');
                savedRef.current = false;
              }}
            >
              再来一桩
            </button>
            <button className="btn" onClick={onBack}>
              回到菜单
            </button>
          </div>
        </div>
      )}
      {sharing && (
        <ShareCard
          info={{
            kind: 'dossier',
            title: isDaily ? '每日案卷' : mode.label,
            subtitle: 'DOSSIER · 一桩命案',
            score,
            lines: [`答对 ${correct} 题 · 最佳连击 ×${bestStreak}`, won ? '结案' : '悬案', `完成 ${Math.min(index, Number.isFinite(limit) ? limit : index)} 轮`],
            date: dailyKey ?? dateKey(),
            shareText: isDaily ? dailyResultShareText({ date: dailyKey ?? dateKey(), mode: 'dossier', score }) : undefined,
          }}
          onClose={() => setSharing(false)}
        />
      )}
    </div>
  );
}

/** 进度条最多画 8 个点，超出的轮次并入当前点 */
function layoutSteps(limit: number): number {
  return Math.min(limit, 8);
}

/** 档案编号：稳定、短、有质感，避免卡片看起来只是三张图 */
function charCode(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return String(h % 9000 + 1000);
}
