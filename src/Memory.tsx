import { useCallback, useEffect, useRef, useState } from 'react';
import { CHARACTERS, CHAR_MAP } from './data/characters';
import { Portrait } from './art/Sprite';
import { audio } from './audio';
import { applyMemoryResult, applyMemoryStart, dailyMemoryDoneOn, markDailyMemory } from './progress';
import { seededRand } from './rng';
import type { Save } from './storage';
import { addCredits, addRecent } from './storage';
import { calcModeReward } from './data/economy';
import { dateKey } from './daily';
import { ShareCard } from './ShareCard';
import { dailyResultShareText } from './dailyShare';

interface SizeOption {
  id: MemorySizeId;
  cols: number;
  rows: number;
  pairs: number;
  label: string;
  sub: string;
}

export type MemorySizeId = '4x3' | '4x4' | '4x5' | '4x6' | '6x4' | '6x5' | '6x6';

const SIZES: SizeOption[] = [
  { id: '4x3', cols: 4, rows: 3, pairs: 6,  label: '轻松', sub: '4×3 · 6 对' },
  { id: '4x4', cols: 4, rows: 4, pairs: 8,  label: '标准', sub: '4×4 · 8 对' },
  { id: '4x5', cols: 4, rows: 5, pairs: 10, label: '进阶', sub: '4×5 · 10 对' },
  { id: '4x6', cols: 4, rows: 6, pairs: 12, label: '困难', sub: '4×6 · 12 对' },
  { id: '6x4', cols: 6, rows: 4, pairs: 12, label: '宽幕', sub: '6×4 · 12 对' },
  { id: '6x5', cols: 6, rows: 5, pairs: 15, label: '噩梦', sub: '6×5 · 15 对' },
  { id: '6x6', cols: 6, rows: 6, pairs: 18, label: '深渊', sub: '6×6 · 18 对' },
];

type CardState = 'down' | 'up' | 'matched';

interface MCard {
  id: number;
  char: string;
  state: CardState;
}

interface Props {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  onBack: () => void;
  dailyKey?: string;
  dailySeed?: number;
  dailySizeId?: SizeOption['id'];
}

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

function buildDeck(pairs: number, rand: () => number = Math.random): MCard[] {
  const chars = shuffle(CHARACTERS, rand).slice(0, pairs).map((c) => c.id);
  const deck = shuffle([...chars, ...chars], rand).map((char, i) => ({ id: i, char, state: 'down' as CardState }));
  return deck;
}

function calcStars(moves: number, pairs: number): number {
  if (moves <= Math.ceil(pairs * 1.6)) return 3;
  if (moves <= Math.ceil(pairs * 2.2)) return 2;
  return 1;
}

const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

export function Memory({ profile, onProfile, onBack, dailyKey, dailySeed, dailySizeId }: Props) {
  const isDaily = !!dailyKey;
  const dailySize = isDaily ? (SIZES.find((s) => s.id === dailySizeId) ?? SIZES[1]) : null;
  const initialSize = dailySize ?? SIZES[1];
  const deckRand = () => (isDaily && dailySeed != null ? seededRand(dailySeed) : Math.random);

  const [size, setSize] = useState<SizeOption>(initialSize);
  const [phase, setPhase] = useState<'intro' | 'peek' | 'play' | 'won'>('intro');
  const [cards, setCards] = useState<MCard[]>(() => buildDeck(initialSize.pairs, deckRand()));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [lock, setLock] = useState(false);
  const [result, setResult] = useState<{ stars: number; moves: number; seconds: number; pairs: number } | null>(null);
  const [lastMatch, setLastMatch] = useState<string | null>(null);
  /** intro 页的两个页签：选牌桌 / 看成绩册 */
  const [introTab, setIntroTab] = useState<'play' | 'book'>('play');
  const [sharing, setSharing] = useState(false);

  const timerRef = useRef<number | null>(null);
  const flipBackRef = useRef<number | null>(null);
  const peekRef = useRef<number | null>(null);
  const matchToastRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const lockRef = useRef(lock);
  lockRef.current = lock;

  const clearTimer = useCallback(() => {
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
  }, []);
  const clearFlipBack = useCallback(() => {
    if (flipBackRef.current) { window.clearTimeout(flipBackRef.current); flipBackRef.current = null; }
  }, []);
  const clearPeek = useCallback(() => {
    if (peekRef.current) { window.clearTimeout(peekRef.current); peekRef.current = null; }
  }, []);
  const clearMatchToast = useCallback(() => {
    if (matchToastRef.current) { window.clearTimeout(matchToastRef.current); matchToastRef.current = null; }
  }, []);

  useEffect(() => () => { clearTimer(); clearFlipBack(); clearPeek(); clearMatchToast(); }, [clearTimer, clearFlipBack, clearPeek, clearMatchToast]);

  useEffect(() => {
    if (phase !== 'play') { clearTimer(); return; }
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearTimer();
  }, [phase, clearTimer]);

  const skipPeek = useCallback(() => {
    if (phaseRef.current !== 'peek') return;
    clearPeek();
    setCards((cur) => cur.map((c) => ({ ...c, state: 'down' as CardState })));
    setLock(false);
    lockRef.current = false;
    setPhase('play');
    phaseRef.current = 'play';
  }, [clearPeek]);

  const start = useCallback((s: SizeOption = size) => {
    clearTimer();
    clearFlipBack();
    clearPeek();
    clearMatchToast();
    // 开局就记一局（中途离开也会计入累计局数）
    onProfile((p) => ({ ...p, progress: applyMemoryStart(p.progress) }));
    const deck = buildDeck(s.pairs, deckRand());
    // Peek: show all cards face up briefly.
    setCards(deck.map((c) => ({ ...c, state: 'up' as CardState })));
    setFlipped([]);
    setMoves(0);
    setMatchedPairs(0);
    setSeconds(0);
    setLock(true);
    lockRef.current = true;
    setResult(null);
    setLastMatch(null);
    setPhase('peek');
    phaseRef.current = 'peek';
    audio.unlock();

    const peekMs = 900 + s.pairs * 90; // 4x3=1440ms ... 4x6=1980ms
    peekRef.current = window.setTimeout(() => {
      setCards((cur) => cur.map((c) => ({ ...c, state: 'down' as CardState })));
      setLock(false);
      lockRef.current = false;
      setPhase('play');
      phaseRef.current = 'play';
      peekRef.current = null;
    }, peekMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearTimer, clearFlipBack, clearPeek, clearMatchToast, onProfile, size, isDaily, dailySeed]);

  const onFlip = (index: number) => {
    if (phaseRef.current !== 'play' || lockRef.current) return;
    const card = cards[index];
    if (!card || card.state !== 'down') return;
    if (flipped.includes(index)) return;

    audio.select();
    buzz(6);

    const nextFlipped = [...flipped, index];
    const nextCards = cards.map((c, i) => (i === index ? { ...c, state: 'up' as CardState } : c));
    setCards(nextCards);
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    // evaluate pair
    const [a, b] = nextFlipped;
    const ca = nextCards[a];
    const cb = nextCards[b];
    const isMatch = ca.char === cb.char;
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (isMatch) {
      const nextMatched = matchedPairs + 1;
      setMatchedPairs(nextMatched);
      const matchedCards = nextCards.map((c, i) => (i === a || i === b ? { ...c, state: 'matched' as CardState } : c));
      setCards(matchedCards);
      setFlipped([]);
      audio.match(Math.min(nextMatched, 8));
      buzz([10, 20, 12]);

      const name = CHAR_MAP[ca.char]?.zh ?? '';
      setLastMatch(name);
      clearMatchToast();
      matchToastRef.current = window.setTimeout(() => { setLastMatch(null); matchToastRef.current = null; }, 1200);

      // mark seen
      onProfile((p) => {
        const seen = { ...p.seen };
        let changed = false;
        for (const id of [ca.char, cb.char]) {
          if (!seen[id]) { seen[id] = 1; changed = true; }
        }
        return changed ? { ...p, seen } : p;
      });

      if (nextMatched >= size.pairs) {
        clearTimer();
        const stars = calcStars(nextMoves, size.pairs);
        setResult({ stars, moves: nextMoves, seconds, pairs: size.pairs });
        setPhase('won');
        phaseRef.current = 'won';
        audio.win();
        onProfile((p) => {
          const today = dailyKey ?? dateKey();
          const alreadyDoneDaily = isDaily && dailyMemoryDoneOn(p.progress.daily, today);
          const reward = calcModeReward({ isNewBest: false, isDaily, alreadyDoneDaily });
          const next = applyMemoryResult(p.progress, {
            size: size.id,
            won: true,
            moves: nextMoves,
            seconds,
            stars,
          });
          const progress = isDaily && dailyKey ? { ...next, daily: markDailyMemory(next.daily, dailyKey) } : next;
          return addRecent(
            addCredits({ ...p, progress }, reward),
            {
              kind: 'memory',
              title: `${isDaily ? '每日翻牌' : '红房间翻牌'} · ${size.sub}`,
              sub: 'RED ROOM · MEMORY',
              score: Math.max(0, 1000 - nextMoves * 10),
              stars,
              lines: [`${size.pairs} 对全部配对`, `${nextMoves} 步 · ${fmt(seconds)}`],
              date: today,
            },
          );
        });
      }
    } else {
      setLock(true);
      lockRef.current = true;
      flipBackRef.current = window.setTimeout(() => {
        setCards((cur) => cur.map((c, i) => (i === a || i === b ? { ...c, state: 'down' as CardState } : c)));
        setFlipped([]);
        setLock(false);
        lockRef.current = false;
        flipBackRef.current = null;
      }, 750);
    }
  };

  /** 回到介绍页（从结算页点「换个难度」或返回）：停掉所有未完成的计时器 */
  const backToIntro = () => {
    clearPeek();
    clearTimer();
    clearFlipBack();
    clearMatchToast();
    setFlipped([]);
    setLock(false);
    lockRef.current = false;
    setPhase('intro');
    phaseRef.current = 'intro';
  };

  const onSizeChange = (s: SizeOption) => {
    if (isDaily) return;
    clearPeek();
    clearTimer();
    clearFlipBack();
    clearMatchToast();
    setSize(s);
    setCards(buildDeck(s.pairs));
    setFlipped([]);
    setMoves(0);
    setMatchedPairs(0);
    setSeconds(0);
    setLock(false);
    lockRef.current = false;
    setResult(null);
    setLastMatch(null);
    setPhase('intro');
    phaseRef.current = 'intro';
  };

  const best = profile.progress.memory?.best?.[size.id];

  return (
    <div className="screen memory-screen" style={{ ['--accent' as string]: '#c8283a', ['--glow' as string]: '#ff5a5a' }}>
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>← 返回</button>
        <h2>{isDaily ? '每日翻牌' : '红房间翻牌'}</h2>
        <div style={{ flex: 1 }} />
        {(phase === 'play' || phase === 'peek') && (
          <div className="quiz-hud">
            <span className="stat">步数 <b>{moves}</b></span>
            <span className="stat">配对 <b>{matchedPairs}</b>/{size.pairs}</span>
            <span className="stat"><b>{fmt(seconds)}</b></span>
          </div>
        )}
      </div>

      <div className="memory-body">
        {phase === 'intro' && (
          <div className="panel memory-intro">
            <div className="eyebrow">{isDaily ? `DAILY MEMORY · ${dailyKey}` : 'RED ROOM · MEMORY'}</div>
            <h2>{isDaily ? '每日翻牌' : '红房间翻牌'}</h2>
            {!isDaily && (
              <div className="seg memory-tabs">
                <button className={'seg-btn' + (introTab === 'play' ? ' on' : '')} onClick={() => setIntroTab('play')}>
                  选牌桌
                </button>
                <button className={'seg-btn' + (introTab === 'book' ? ' on' : '')} onClick={() => setIntroTab('book')}>
                  成绩册 <span className="seg-n">{Object.keys(profile.progress.memory?.best ?? {}).length}/{SIZES.length}</span>
                </button>
              </div>
            )}
            {isDaily ? (
              <>
                <p>
                  今天的红幕已经固定。{size.sub}，同一组面孔，只属于今天。
                </p>
                <div className="found-row" style={{ marginTop: 0 }}>
                  <span className="tag">每日挑战</span>
                  <span className="tag">{size.label}</span>
                  <span className="tag">{size.sub}</span>
                </div>
                <div className="row">
                  <button className="btn" onClick={onBack}>返回</button>
                  <button className="btn primary" onClick={() => start(size)}>开始今日翻牌</button>
                </div>
              </>
            ) : introTab === 'book' ? (
              <>
                <p>七张牌桌的账本。每一张都记下你的最少步数、最快时间与星级。</p>
                <div className="mem-book">
                  {SIZES.map((s) => {
                    const b = profile.progress.memory?.best?.[s.id];
                    return (
                      <div key={s.id} className={'mem-book-row' + (b ? ' ok' : '')}>
                        <span className="mem-book-size">{s.sub}</span>
                        <span className="mem-book-label">{s.label}</span>
                        <span className="mem-book-best">
                          {b ? (
                            <>
                              <b>{b.moves}</b> 步 · {fmt(b.seconds)} · <i className="mem-stars">{'★'.repeat(b.stars)}{'☆'.repeat(3 - b.stars)}</i>
                            </>
                          ) : (
                            <em>未通关</em>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="row">
                  <button className="btn" onClick={onBack}>返回</button>
                  <button className="btn primary" onClick={() => setIntroTab('play')}>去选牌桌</button>
                </div>
              </>
            ) : (
              <>
                <p>幕布后面藏着同一张面孔的两次出现。<br />翻开它们，记住它们，在它们消失之前再次找到它们。</p>
                <div className="memory-sizes">
                  {SIZES.map((s) => (
                    <button
                      key={s.id}
                      className={'memory-size' + (s.id === size.id ? ' on' : '')}
                      onClick={() => onSizeChange(s)}
                    >
                      <div className="memory-size-label">{s.label}</div>
                      <div className="memory-size-sub">{s.sub}</div>
                      {profile.progress.memory?.best?.[s.id] && (
                        <div className="memory-size-best">
                          {'★'.repeat(profile.progress.memory!.best[s.id].stars)}{'☆'.repeat(3 - profile.progress.memory!.best[s.id].stars)}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                {best && (
                  <p style={{ marginTop: 10, fontSize: '.85rem', opacity: .8 }}>
                    当前难度最佳：{best.moves} 步 · {fmt(best.seconds)} · {'★'.repeat(best.stars)}{'☆'.repeat(3 - best.stars)}
                  </p>
                )}
                <div className="row">
                  <button className="btn" onClick={onBack}>返回</button>
                  <button className="btn primary" onClick={() => start(size)}>开始翻牌</button>
                </div>
              </>
            )}
          </div>
        )}

        {(phase === 'play' || phase === 'peek') && (
          <div className="memory-stage" onClick={phase === 'peek' ? skipPeek : undefined}>
            {phase === 'peek' && <button className="memory-peek-banner" onClick={skipPeek}>记住这些面孔… 点一下开始</button>}
            <div className="memory-board-wrap">
              <div
                className="memory-board"
                data-cols={size.cols}
                data-rows={size.rows}
                style={{ gridTemplateColumns: `repeat(${size.cols}, minmax(0, 1fr))` }}
              >
                {cards.map((c, i) => {
                  const up = c.state === 'up' || c.state === 'matched';
                  const matched = c.state === 'matched';
                  return (
                    <button
                      key={c.id}
                      className={'mcard' + (up ? ' up' : '') + (matched ? ' matched' : '')}
                      onClick={() => onFlip(i)}
                      aria-label={up ? CHAR_MAP[c.char]?.zh : '翻开卡片'}
                      disabled={c.state === 'matched' || phase === 'peek'}
                    >
                      <div className="mcard-inner">
                        <div className="mcard-face mcard-back" aria-hidden="true">
                          <div className="mcard-back-eye" />
                        </div>
                        <div className="mcard-face mcard-front">
                          <Portrait id={c.char} className="art" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="memory-footnote">
              {lastMatch ? <span className="memory-match-name">配对成功：{lastMatch}</span> : <span className="eyebrow">记住面孔。红幕会再合上。</span>}
            </div>
          </div>
        )}

        {phase === 'won' && result && (
          <div className="panel memory-result">
            <div className="eyebrow">{isDaily ? 'DAILY MEMORY COMPLETE' : 'MEMORY COMPLETE'}</div>
            <h2>{isDaily ? '今日幕布落下' : '幕布落下'}</h2>
            <div className="bigstar stars">
              {[1, 2, 3].map((i) => (
                <span key={i} className={i <= result.stars ? '' : 'off'}>★</span>
              ))}
            </div>
            <p>
              用了 <b style={{ color: '#ffd9a8', fontSize: '1.2em' }}>{result.moves}</b> 步 · {fmt(result.seconds)}
              <br />
              <span style={{ fontSize: '.85em', opacity: 0.8 }}>
                {result.pairs} 对全部配对完成
              </span>
            </p>
            {isDaily ? (
              <div className="carry-note">今日翻牌已记录。明天会换一张新的红幕。</div>
            ) : best && (
              <div className="carry-note">
                最佳：{best.moves} 步 · {fmt(best.seconds)} · {'★'.repeat(best.stars)}{'☆'.repeat(3 - best.stars)}
              </div>
            )}
            <div className="row">
              {!isDaily && <button className="btn" onClick={backToIntro}>换个难度</button>}
              <button className="btn" onClick={() => setSharing(true)}>分享战绩</button>
              <button className="btn" onClick={() => start(size)}>再来一次</button>
              <button className="btn primary" onClick={onBack}>返回</button>
            </div>
          </div>
        )}
      </div>
      {sharing && result && (
        <ShareCard
          info={{
            kind: 'memory',
            title: isDaily ? '每日翻牌' : `红房间翻牌 · ${size.label}`,
            subtitle: size.sub,
            stars: result.stars,
            lines: [`${result.pairs} 对全部配对`, `${result.moves} 步 · ${fmt(result.seconds)}`],
            date: dailyKey ?? dateKey(),
            shareText: isDaily ? dailyResultShareText({ date: dailyKey ?? dateKey(), mode: 'memory', score: Math.max(0, 1000 - result.moves * 10) }) : undefined,
          }}
          onClose={() => setSharing(false)}
        />
      )}
    </div>
  );
}
