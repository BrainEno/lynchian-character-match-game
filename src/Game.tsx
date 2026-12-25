import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LEVELS, type Level } from './levels';
import { CHAR_MAP, UNI } from './data/characters';
import { Portrait } from './art/Sprite';
import { SpriteCameo } from './art/SpriteCameo';
import { SPRITE_MAP, hasSprite } from './data/sprites';
import {
  TICKET_SYMBOL,
  calcLinkReward,
  isSpriteUnlocked,
  nextRedeemTarget,
} from './data/economy';
import { audio } from './audio';
import {
  BANK_CAP,
  COMBO_CAP,
  EMPTY_BANK,
  MISTAKE_PENALTY,
  applyGravity,
  countTiles,
  findHint,
  findMove,
  findPath,
  guestUniverses,
  newRun,
  reveal,
  shuffleGrid,
  syncIds,
  timeRefund,
  type Bank,
  type Grid,
  type Pt,
  type Run,
  type Tile,
} from './game';
import { writeRun, type Save } from './storage';
import { applyResult } from './progress';
import { addCredits, addRecent } from './storage';
import { dailyDoneOn } from './progress';
import { ShareCard } from './ShareCard';
import { dailyResultShareText } from './dailyShare';
import { dateKey } from './daily';
import { SettingsPanel } from './SettingsPanel';

interface Props {
  levelId: number;
  resume: Run | null;
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  onExit: () => void;
  onNext: (id: number) => void;
  onRetry: () => void;
  dailyKey?: string;
  dailyGrid?: Grid;
}

type Phase = 'intro' | 'play' | 'pause' | 'won' | 'lost';

const GRAV: Record<string, string> = {
  none: '',
  down: '重力 ↓',
  up: '重力 ↑',
  left: '重力 ←',
  right: '重力 →',
  centerH: '左右合拢',
  centerV: '上下合拢',
};
const SHAPE: Record<string, string> = {
  diamond: '菱形',
  ring: '回字',
  cross: '十字',
  hourglass: '沙漏',
  holes: '窗洞',
  twin: '双岛',
  stairs: '阶梯',
  frame: '边框',
  wings: '双翼',
  pyramid: '金字塔',
  arch: '拱门',
  spiral: '回旋',
};

export const mechanics = (l: Level) => {
  const t: string[] = [];
  if (GRAV[l.gravity]) t.push(GRAV[l.gravity]);
  if (SHAPE[l.shape]) t.push(SHAPE[l.shape]);
  if (l.veil) t.push('红幕迷雾');
  if (l.walls) t.push('立柱');
  if (l.drift) t.push('分身换位');
  if (l.blackout) t.push('突然停电');
  return t;
};

const fmt = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

const buzz = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
};

function jag(points: [number, number][]): string {
  const out: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(2, Math.round(len / 11));
    const nx = -(y2 - y1) / (len || 1);
    const ny = (x2 - x1) / (len || 1);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const off = k === 0 ? 0 : (Math.random() - 0.5) * 7;
      out.push(`${(x1 + (x2 - x1) * t + nx * off).toFixed(1)},${(y1 + (y2 - y1) * t + ny * off).toFixed(1)}`);
    }
  }
  const last = points[points.length - 1];
  out.push(`${last[0]},${last[1]}`);
  return out.join(' ');
}

function find(grid: Grid, id: number): Pt | null {
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[r].length; c++) if (grid[r][c]?.id === id) return [r, c];
  return null;
}

interface TileProps {
  tile: Tile;
  x: number;
  y: number;
  w: number;
  h: number;
  sel: boolean;
  hint: boolean;
  warn: boolean;
  shake: boolean;
  onPick: (id: number) => void;
  onHover: (t: string | null) => void;
  onFlash: (t: string) => void;
}

const TileView = memo(function TileView({ tile, x, y, w, h, sel, hint, warn, shake, onPick, onHover, onFlash }: TileProps) {
  // 位置用 left/top 而不是 transform：悬停/选中时的 scale 会围绕卡片中心缩放，不会把位移也一起放大
  const style = { width: w, height: h, left: x, top: y };
  if (tile.wall) return <div className="wall" style={style} />;
  const cls = ['tile', sel && 'sel', hint && 'hint', warn && 'warn', shake && 'shake', tile.veil && 'veil'].filter(Boolean).join(' ');
  return (
    <button
      className={cls}
      style={style}
      aria-label={CHAR_MAP[tile.t]?.zh}
      onClick={() => onPick(tile.id)}
      // 鼠标：悬停即显示角色名。触屏/触控笔的 pointerenter 与 pointerleave 会在按下/抬起时各触发一次，
      // 若不过滤 pointerType，手指一抬起名字就消失，所以只处理鼠标的悬停事件。
      onPointerEnter={(e) => e.pointerType === 'mouse' && !tile.veil && onHover(tile.t)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
      // 触屏：按下一张牌时短暂显示它的角色名（由 Game 负责计时收起）
      onPointerDown={(e) => e.pointerType !== 'mouse' && !tile.veil && onFlash(tile.t)}
    >
      {tile.veil ? <div className="veil-face" /> : <Portrait id={tile.t} className="art" />}
    </button>
  );
});

/** 触屏按下角色名的显示时长（毫秒） */
const FLASH_MS = 1800;
/** 自适应卡片宽度上下限（像素）。触屏设备下限更高，避免后期关卡卡片小到手指点不准。 */
const FIT_MIN_TOUCH = 36;
const FIT_MIN_TOUCH_WIDE = 40;
const FIT_MIN_MOUSE = 24;
const FIT_MAX = 110;

interface Ghost {
  key: number;
  t: string;
  r: number;
  c: number;
}

export default function Game({ levelId, resume, profile, onProfile, onExit, onNext, onRetry, dailyKey, dailyGrid }: Props) {
  const level = LEVELS[levelId - 1];
  const uni = UNI[level.theme];
  const settings = profile.settings;
  const isDaily = !!dailyKey;

  const [run, setRun] = useState<Run>(() => {
    if (resume) {
      syncIds(resume.grid);
      return resume;
    }
    return newRun(level, isDaily ? EMPTY_BANK : (profile.bank ?? EMPTY_BANK), dailyGrid);
  });
  const runRef = useRef(run);
  runRef.current = run;
  const [phase, setPhase] = useState<Phase>(resume ? 'pause' : 'intro');
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const [sel, setSel] = useState<number | null>(null);
  const selRef = useRef<number | null>(null);
  selRef.current = sel;
  const [hintIds, setHintIds] = useState<number[]>([]);
  const [warnIds, setWarnIds] = useState<number[]>([]);
  const [shakeIds, setShakeIds] = useState<number[]>([]);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [bolt, setBolt] = useState<{ key: number; pts: string } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  // 触屏没有悬停：按下一张牌后，角色名显示 FLASH_MS 毫秒再自动收起
  const flashTimer = useRef<number | undefined>(undefined);
  const flashName = useCallback((t: string) => {
    setHover(t);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setHover(null), FLASH_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(flashTimer.current), []);
  const [notice, setNotice] = useState<string | null>(null);
  const [toasts, setToasts] = useState<{ key: number; t: string }[]>([]);
  const [dark, setDark] = useState(false);
  const [flicker, setFlicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [result, setResult] = useState<{ stars: number; bonus: number; score: number; found: string[]; carry: Bank; combo: number; timeLeft: number; mistakes: number; creditsEarned: number; cameoId: string | null } | null>(null);
  const [sharing, setSharing] = useState(false);
  const guests = useMemo(() => guestUniverses(level, run.grid), [level, run.grid]);
  const carried = run.carried ?? EMPTY_BANK;
  const [area, setArea] = useState({ w: 900, h: 600 });

  const areaRef = useRef<HTMLDivElement>(null);
  const keyN = useRef(1);
  const lastMatch = useRef(0);
  const driftAcc = useRef(0);
  const driftPair = useRef<[number, number] | null>(null);
  const blackAcc = useRef(0);
  const tickN = useRef(0);
  const timeouts = useRef<number[]>([]);
  // 停电的预警闪烁与黑屏超时：必须能在暂停时整体取消，否则暂停后仍会变黑
  const blackTimers = useRef<number[]>([]);
  const clearBlackout = useCallback(() => {
    blackTimers.current.forEach((i) => clearTimeout(i));
    blackTimers.current = [];
  }, []);
  const laterBlack = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    blackTimers.current.push(id);
    return id;
  }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeouts.current.push(id);
    return id;
  }, []);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const discard = useRef(false);
  const lostRecorded = useRef(false);

  useEffect(() => {
    const ids = timeouts.current;
    return () => {
      ids.forEach((i) => clearTimeout(i));
      if (isDaily) return;
      const ph = phaseRef.current;
      if (!discard.current && (ph === 'play' || ph === 'pause') && runRef.current.timeLeft > 0 && countTiles(runRef.current.grid) > 0) {
        writeRun(runRef.current);
      }
    };
  }, [isDaily]);

  /* ----- 尺寸自适应（布局阶段同步测量；使用 offsetWidth/offsetHeight 免疫滚动条显隐引起的 ResizeObserver 振荡） ----- */
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const upd = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w <= 0 || h <= 0) return;
      setArea((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    upd();
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { cols, rows } = level;
  const isCompact = area.w <= 640;
  const calcGeo = useCallback((s: number) => {
    const w = s;
    // 移动端紧凑屏使用更接近方形的卡片比例，减少横向浪费并显著放大可点击面积
    const ratio = isCompact ? (cols >= 8 ? 1.05 : 1.12) : 1.2;
    const h = Math.round(s * ratio);
    // 移动端与小卡片收紧间距和外圈留白，让棋盘尽量铺满屏幕
    const gap = isCompact ? (s <= 44 ? 2 : 3) : (s <= 34 ? 2 : Math.max(3, Math.round(s * 0.07)));
    const pw = w + gap;
    const ph = h + gap;
    const padX = isCompact ? Math.max(6, Math.round(pw * 0.24)) : Math.max(10, Math.round(pw * (s <= 40 ? 0.42 : 0.5)));
    const padY = isCompact ? Math.max(6, Math.round(ph * 0.24)) : Math.max(10, Math.round(ph * (s <= 40 ? 0.42 : 0.5)));
    return { w, h, gap, pw, ph, padX, padY, W: cols * pw - gap + padX * 2, H: rows * ph - gap + padY * 2 };
  }, [cols, rows, isCompact]);

  const fit = useMemo(() => {
    // 扣除 .board-area 内边距及缓冲，用精确布局公式二分求解最大卡片宽度，彻底杜绝溢出导致的滚动条/提示条振荡闪烁
    const inset = isCompact ? 6 : 24;
    const availW = Math.max(0, area.w - inset);
    const availH = Math.max(0, area.h - inset);
    // 触屏设备：宁可让棋盘可滚动，也不把卡片缩到手指点不准的尺寸。
    const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const minFit = coarse ? (area.w >= 400 ? FIT_MIN_TOUCH_WIDE : FIT_MIN_TOUCH) : FIT_MIN_MOUSE;
    let lo = minFit;
    let hi = FIT_MAX;
    let best = minFit;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const g = calcGeo(mid);
      if (g.W <= availW && g.H <= availH) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return best;
  }, [area, calcGeo, isCompact]);
  const size = settings.auto ? fit : settings.cardSize;
  const G = useMemo(() => calcGeo(size), [calcGeo, size]);
  const Gref = useRef(G);
  Gref.current = G;

  /* ----- 计时与机制 ----- */
  useEffect(() => {
    if (phase !== 'play') return;
    const id = window.setInterval(() => {
      const cur = runRef.current;
      if (cur.timeLeft - 0.25 <= 0) {
        setRun({ ...cur, timeLeft: 0, combo: 0 });
        setPhase('lost');
        if (!isDaily) writeRun(null);
        audio.lose();
        // 失败局也记入逐关记录（attempts / bestCombo），但不改变星级与最高分。
        // 用 ref 保证同一局只记一次（计时器的闭包可能被重跑）。
        if (!isDaily && !lostRecorded.current) {
          lostRecorded.current = true;
          const today = dateKey();
          onProfile((p) => ({
            ...p,
            progress: applyResult(p.progress, {
              levelId,
              won: false,
              stars: 0,
              score: 0,
              maxCombo: cur.maxCombo,
              timeLeft: 0,
              date: today,
              daily: false,
            }),
          }));
        }
        return;
      }
      const stale = performance.now() - lastMatch.current > 6000;
      setRun((r) => ({ ...r, timeLeft: r.timeLeft - 0.25, combo: stale ? 0 : r.combo }));

      // 分身换位
      if (level.drift) {
        driftAcc.current += 0.25;
        if (driftAcc.current >= level.drift - 1.6 && !driftPair.current) {
          const tiles: Tile[] = [];
          runRef.current.grid.forEach((row) => row.forEach((t) => t && !t.wall && !t.veil && tiles.push(t)));
          if (tiles.length >= 2) {
            const a = tiles[Math.floor(Math.random() * tiles.length)];
            const others = tiles.filter((t) => t.t !== a.t);
            if (others.length) {
              const b = others[Math.floor(Math.random() * others.length)];
              driftPair.current = [a.id, b.id];
              setWarnIds([a.id, b.id]);
              audio.warn();
            }
          }
        }
        if (driftAcc.current >= level.drift) {
          driftAcc.current = 0;
          const pair = driftPair.current;
          driftPair.current = null;
          setWarnIds([]);
          if (pair) {
            setRun((r) => {
              const pa = find(r.grid, pair[0]);
              const pb = find(r.grid, pair[1]);
              if (!pa || !pb) return r;
              const g = r.grid.map((row) => row.slice());
              const tmp = g[pa[0]][pa[1]];
              g[pa[0]][pa[1]] = g[pb[0]][pb[1]];
              g[pb[0]][pb[1]] = tmp;
              return { ...r, grid: g };
            });
            audio.shuffle();
          }
        }
      }
      // 停电
      if (level.blackout) {
        blackAcc.current += 0.25;
        if (blackAcc.current >= level.blackout) {
          blackAcc.current = 0;
          setFlicker(true);
          audio.warn();
          laterBlack(() => {
            setFlicker(false);
            setDark(true);
            laterBlack(() => setDark(false), 2200);
          }, 800);
        }
      }
      tickN.current++;
      if (!isDaily && tickN.current % 20 === 0) writeRun(runRef.current);
    }, 250);
    return () => clearInterval(id);
  }, [phase, level.drift, level.blackout, later, isDaily, levelId, onProfile]);

  // 离开对局中（暂停 / 通关 / 失败）时，取消未完成的停电并恢复正常画面
  useEffect(() => {
    if (phase === 'play') return;
    clearBlackout();
    setFlicker(false);
    setDark(false);
  }, [phase, clearBlackout]);
  useEffect(() => clearBlackout, [clearBlackout]);

  // 切后台自动暂停；Esc 暂停
  useEffect(() => {
    const vis = () => {
      if (document.hidden && phaseRef.current === 'play') setPhase('pause');
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhase((p) => (p === 'play' ? 'pause' : p === 'pause' ? 'play' : p));
    };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('keydown', key);
    };
  }, []);

  // 持久化棋盘
  useEffect(() => {
    if (isDaily) return;
    if (phase === 'play' || phase === 'pause') writeRun(run);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.grid, phase, isDaily]);

  // 无路可走时自动洗牌
  useEffect(() => {
    if (phase !== 'play') return;
    if (countTiles(run.grid) === 0) return;
    if (!findMove(run.grid)) {
      const id = later(() => {
        audio.shuffle();
        setNotice('无路可走 · 红房间替你重新洗牌');
        later(() => setNotice(null), 2200);
        setRun((r) => ({ ...r, grid: shuffleGrid(r.grid, level.gravity) }));
        setSel(null);
      }, 750);
      return () => clearTimeout(id);
    }
  }, [run.grid, phase, later]);

  /* ----- 结算 ----- */
  const finish = useCallback(
    (r: Run) => {
      const ratio = r.timeLeft / r.totalTime;
      const stars = ratio >= 0.4 ? 3 : ratio >= 0.15 ? 2 : 1;
      const bonus = Math.round(r.timeLeft) * 10 + stars * 500;
      const score = r.score + bonus;
      // 剩余道具结转到下一关（每种最多 BANK_CAP 件）
      const carry: Bank = {
        hints: Math.min(BANK_CAP, r.hints),
        shuffles: Math.min(BANK_CAP, r.shuffles),
        coffee: Math.min(BANK_CAP, r.coffee),
      };
      const today = dailyKey ?? dateKey();
      const firstClear = !isDaily && (profileRef.current.stars[levelId] ?? 0) === 0;
      const alreadyDoneDaily = isDaily && dailyDoneOn(profileRef.current.progress.daily, today);
      const creditsEarned = calcLinkReward({ firstClear, stars, isDaily, alreadyDoneDaily });
      // 本关结算彩蛋：优先播放已兑换动画且本关新收录/出现的角色
      const unlockedPool = Object.keys(SPRITE_MAP).filter((id) =>
        isSpriteUnlocked(id, profileRef.current.unlockedSprites),
      );
      const cameoId = r.found.find((id) => unlockedPool.includes(id)) ?? unlockedPool[0] ?? null;
      setResult({ stars, bonus, score, found: r.found, carry, combo: r.maxCombo, timeLeft: r.timeLeft, mistakes: r.mistakes, creditsEarned, cameoId });
      if (!isDaily) writeRun(null);
      onProfile((p) => {
        if (isDaily && dailyKey) {
          return addRecent(
            addCredits(
              {
                ...p,
                plays: p.plays + 1,
                progress: applyResult(p.progress, {
                  levelId,
                  won: true,
                  stars,
                  score,
                  maxCombo: r.maxCombo,
                  timeLeft: r.timeLeft,
                  date: today,
                  daily: true,
                }),
              },
              creditsEarned,
            ),
            {
              kind: 'link',
              title: `每日连连看 · ${level.zh}`,
              sub: 'DAILY DREAM · LINK',
              score,
              stars,
              lines: [`剩余 ${Math.round(r.timeLeft)} 秒 · 最高连击 ×${r.maxCombo}`, `失误 ${r.mistakes} 次`],
              date: today,
            },
          );
        }
        return addRecent(
          addCredits(
            {
              ...p,
              unlocked: Math.max(p.unlocked, Math.min(LEVELS.length, levelId + 1)),
              stars: { ...p.stars, [levelId]: Math.max(p.stars[levelId] || 0, stars) },
              best: { ...p.best, [levelId]: Math.max(p.best[levelId] || 0, score) },
              plays: p.plays + 1,
              bank: carry,
              progress: applyResult(p.progress, {
                levelId,
                won: true,
                stars,
                score,
                maxCombo: r.maxCombo,
                timeLeft: r.timeLeft,
                date: today,
                daily: false,
              }),
            },
            creditsEarned,
          ),
          {
            kind: 'link',
            title: `第 ${levelId} 关 · ${level.zh}`,
            sub: `LEVEL ${String(levelId).padStart(2, '0')} · ${level.en}`,
            score,
            stars,
            lines: [`剩余 ${Math.round(r.timeLeft)} 秒 · 最高连击 ×${r.maxCombo}`, `失误 ${r.mistakes} 次`],
            date: today,
          },
        );
      });
      audio.win();
      setPhase('won');
    },
    [levelId, onProfile, isDaily, dailyKey],
  );

  /* ----- 点击 ----- */
  const onPick = useCallback(
    (id: number) => {
      if (phaseRef.current !== 'play') return;
      const r = runRef.current;
      const pos = find(r.grid, id);
      if (!pos) return;
      const tile = r.grid[pos[0]][pos[1]];
      if (!tile || tile.wall || tile.veil) return;
      const cur = selRef.current;
      if (cur === null) {
        setSel(id);
        audio.select();
        return;
      }
      if (cur === id) {
        setSel(null);
        return;
      }
      const sp = find(r.grid, cur);
      const st = sp ? r.grid[sp[0]][sp[1]] : null;
      if (!sp || !st) {
        setSel(id);
        return;
      }
      if (st.t !== tile.t) {
        setSel(id);
        audio.select();
        return;
      }
      const path = findPath(r.grid, sp, pos);
      if (!path) {
        setShakeIds([cur, id]);
        later(() => setShakeIds([]), 380);
        setSel(null);
        audio.fail();
        buzz([15, 40, 15]);
        setRun((x) => ({ ...x, combo: 0, mistakes: x.mistakes + 1, timeLeft: Math.max(0, x.timeLeft - MISTAKE_PENALTY) }));
        setNotice(`错误连接 · −${MISTAKE_PENALTY} 秒`);
        later(() => setNotice(null), 1200);
        return;
      }
      // ---- 成功消除 ----
      const g = Gref.current;
      const px = (pc: number) =>
        pc === 0 ? g.padX * 0.45 : pc === cols + 1 ? g.W - g.padX * 0.45 : g.padX + (pc - 1) * g.pw + g.w / 2;
      const py = (pr: number) =>
        pr === 0 ? g.padY * 0.45 : pr === rows + 1 ? g.H - g.padY * 0.45 : g.padY + (pr - 1) * g.ph + g.h / 2;
      setBolt({ key: keyN.current++, pts: jag(path.map(([pr, pc]) => [px(pc), py(pr)] as [number, number])) });
      const gk = keyN.current++;
      setGhosts((gs) => [...gs, { key: gk, t: tile.t, r: sp[0], c: sp[1] }, { key: gk + 1000000, t: tile.t, r: pos[0], c: pos[1] }]);
      later(() => setGhosts((gs) => gs.filter((x) => x.key !== gk && x.key !== gk + 1000000)), 520);
      later(() => setBolt(null), 600);
      setSel(null);
      setHintIds([]);

      const now = performance.now();
      const combo = now - lastMatch.current < 6000 ? r.combo + 1 : 1;
      lastMatch.current = now;
      audio.match(combo);
      buzz(combo >= 4 ? [10, 20, 18] : 12);

      let grid: Grid = r.grid.map((row) => row.slice());
      grid[sp[0]][sp[1]] = null;
      grid[pos[0]][pos[1]] = null;
      grid = applyGravity(grid, level.gravity);
      grid = reveal(grid);

      const isNew = !profileRef.current.seen[tile.t] && !r.found.includes(tile.t);
      onProfile((p) => ({ ...p, seen: { ...p.seen, [tile.t]: (p.seen[tile.t] || 0) + 1 } }));
      if (isNew) {
        const k = keyN.current++;
        // 同时只展示一条最新收录提示，避免快速消除时堆叠遮挡棋盘
        setToasts([{ key: k, t: tile.t }]);
        later(() => setToasts((ts) => ts.filter((x) => x.key !== k)), 2000);
      }
      const next: Run = {
        ...r,
        grid,
        combo,
        maxCombo: Math.max(r.maxCombo, combo),
        score: r.score + 100 * Math.min(combo, COMBO_CAP),
        timeLeft: r.timeLeft + timeRefund(level, combo),
        pairsDone: r.pairsDone + 1,
        found: isNew ? [...r.found, tile.t] : r.found,
      };
      setRun(next);
      if (countTiles(grid) === 0) finish(next);
    },
    [cols, rows, level, later, onProfile, finish],
  );

  /* ----- 道具 ----- */
  const useHint = () => {
    if (phase !== 'play' || run.hints <= 0) return;
    const mv = findHint(run.grid, level.gravity);
    if (!mv) return;
    const a = run.grid[mv.a[0]][mv.a[1]];
    const b = run.grid[mv.b[0]][mv.b[1]];
    if (!a || !b) return;
    setHintIds([a.id, b.id]);
    audio.hint();
    buzz(8);
    later(() => setHintIds([]), 2800);
    setRun((r) => ({ ...r, hints: r.hints - 1 }));
  };
  const useShuffle = () => {
    if (phase !== 'play' || run.shuffles <= 0) return;
    audio.shuffle();
    setSel(null);
    setRun((r) => ({ ...r, shuffles: r.shuffles - 1, grid: shuffleGrid(r.grid, level.gravity), combo: 0 }));
  };
  const useCoffee = () => {
    if (phase !== 'play' || run.coffee <= 0) return;
    audio.coffee();
    setNotice('一杯好咖啡，+20 秒');
    later(() => setNotice(null), 1600);
    setRun((r) => ({ ...r, coffee: r.coffee - 1, timeLeft: r.timeLeft + 20 }));
  };

  const setSize = (v: number) => onProfile((p) => ({ ...p, settings: { ...p.settings, cardSize: v, auto: false } }));
  const timePct = Math.max(0, Math.min(1, run.timeLeft / run.totalTime));
  const hoverChar = hover ? CHAR_MAP[hover] : null;

  const cells = useMemo(() => {
    const out: { tile: Tile; r: number; c: number }[] = [];
    run.grid.forEach((row, r) => row.forEach((tile, c) => tile && out.push({ tile, r, c })));
    return out;
  }, [run.grid]);

  return (
    <div className="screen game" style={{ ['--accent' as string]: uni.color, ['--glow' as string]: uni.glow }}>
      <div className="hud">
        <button className="btn sm hud-back" onClick={onExit} aria-label="返回">
          <span className="hud-back-full">← 离开</span>
          <span className="hud-back-short">←</span>
        </button>
        <div className="lvname">
          <span className="lvname-id">{isDaily ? '每日挑战' : `第 ${level.id} 关`}</span>
          <span className="lvname-sep"> · </span>
          <span className="lvname-zh">{level.zh}</span>
        </div>
        <div className="hud-spacer" />
        {run.combo > 1 && (
          <div className="combo" key={run.combo}>
            连击 ×{Math.min(run.combo, COMBO_CAP)}
          </div>
        )}
        <div className="stat stat-score">
          <span className="stat-label">得分 </span><b>{run.score}</b>
        </div>
        <div className="stat stat-pairs">
          <span className="stat-label">剩余 </span><b>{run.pairsTotal - run.pairsDone}</b><span className="stat-label"> 对</span>
        </div>
        <div className="stat stat-time">
          <b>{fmt(run.timeLeft)}</b>
        </div>
        <button className="btn sm" onClick={() => setShowSettings((s) => !s)} aria-label="设置">
          <span className="hud-gear">⚙</span><span className="hud-gear-label"> 设置</span>
        </button>
        <button className="btn sm" onClick={() => setPhase((p) => (p === 'play' ? 'pause' : p))} disabled={phase !== 'play'}>
          ❚❚
        </button>
      </div>
      <div className="timewrap">
        <div className={'timebar' + (timePct < 0.2 ? ' low' : '')}>
          <i style={{ width: timePct * 100 + '%' }} />
        </div>
      </div>
      {showSettings && (
        <div className="pop">
          <SettingsPanel profile={profile} onProfile={onProfile} currentSize={size} />
        </div>
      )}
      {dark && <div className="darkbanner">— 停 电 —</div>}
      {notice && <div className="notice">{notice}</div>}

      <div className="board-area" ref={areaRef}>
        <div
          className={['board', phase !== 'play' && 'hide', dark && 'dark', flicker && 'flicker'].filter(Boolean).join(' ')}
          style={{ width: G.W, height: G.H }}
        >
          {cells.map(({ tile, r, c }) => (
            <TileView
              key={tile.id}
              tile={tile}
              x={G.padX + c * G.pw}
              y={G.padY + r * G.ph}
              w={G.w}
              h={G.h}
              sel={sel === tile.id}
              hint={hintIds.includes(tile.id)}
              warn={warnIds.includes(tile.id)}
              shake={shakeIds.includes(tile.id)}
              onPick={onPick}
              onHover={setHover}
              onFlash={flashName}
            />
          ))}
          {ghosts.map((gh) => (
            <div
              key={gh.key}
              className="ghost"
              style={{ width: G.w, height: G.h, transform: `translate(${G.padX + gh.c * G.pw}px, ${G.padY + gh.r * G.ph}px)` }}
            >
              <Portrait id={gh.t} className="art" />
            </div>
          ))}
          {bolt && (
            <svg className="bolt-layer" width={G.W} height={G.H} key={bolt.key}>
              <polyline points={bolt.pts} stroke={uni.glow} strokeWidth="9" opacity=".35" />
              <polyline points={bolt.pts} stroke="#fff" strokeWidth="2.6" style={{ filter: `drop-shadow(0 0 5px ${uni.glow})` }} />
            </svg>
          )}
        </div>
      </div>
      {(G.W > area.w + 8 || G.H > area.h + 8) && (phase === 'play' || phase === 'pause') && (
        <div className="scroll-hint" aria-hidden="true">
          {G.W > area.w + 8 && G.H > area.h + 8 ? '↔ 可滑动查看完整棋盘 ↕' : G.W > area.w + 8 ? '← 左右滑动查看完整棋盘 →' : '↑↓ 上下滑动查看完整棋盘'}
        </div>
      )}

      <div className="dock">
        <button className="btn sm" onClick={useHint} disabled={phase !== 'play' || run.hints <= 0}>
          提示<span className="n">{run.hints}</span>
        </button>
        <button className="btn sm" onClick={useShuffle} disabled={phase !== 'play' || run.shuffles <= 0}>
          洗牌<span className="n">{run.shuffles}</span>
        </button>
        <button className="btn sm" onClick={useCoffee} disabled={phase !== 'play' || run.coffee <= 0}>
          ☕ 好咖啡<span className="n">{run.coffee}</span>
        </button>
        <div className="hovername">{hoverChar ? `${hoverChar.zh} · ${hoverChar.en}` : <span className="hover-hint">点按卡片查看角色名</span>}</div>
        <div className="sizer">
          <span className="sizer-label">卡片</span>
          <input type="range" min={24} max={110} value={size} onChange={(e) => setSize(+e.target.value)} aria-label="卡片大小" />
          <span className="sizer-val">{size}</span>
          <button
            className="btn sm"
            onClick={() =>
              onProfile((p) => ({
                ...p,
                settings: { ...p.settings, auto: !p.settings.auto, cardSize: p.settings.auto ? size : p.settings.cardSize },
              }))
            }
            style={settings.auto ? { borderColor: uni.glow } : undefined}
          >
            自适应
          </button>
        </div>
      </div>

      <div className="toasts">
        {toasts.map((t) => (
          <div className="toast" key={t.key} style={{ borderColor: UNI[CHAR_MAP[t.t].u].glow }}>
            <Portrait id={t.t} className="art" />
            <div>
              <small>已收录 NEW</small>
              {CHAR_MAP[t.t].zh}
            </div>
          </div>
        ))}
      </div>

      {phase === 'intro' && (
        <div className="overlay">
          <div className="panel">
            <div className="eyebrow">{isDaily ? `DAILY CASE · ${dailyKey}` : `LEVEL ${String(level.id).padStart(2, '0')} / ${LEVELS.length}`}</div>
            <h2>{isDaily ? `今日梦境：${level.zh}` : level.zh}</h2>
            <div className="sub">{level.en}</div>
            <p>{level.blurb}</p>
            <div className="found-row" style={{ marginTop: 0 }}>
              {isDaily && <span className="tag bank">每日挑战</span>}
              {mechanics(level).length === 0 ? <span className="tag">经典规则</span> : mechanics(level).map((m) => <span className="tag" key={m}>{m}</span>)}
              <span className="tag">限时 {fmt(run.totalTime)}</span>
              {guests.length > 0 && <span className="tag guest">跨宇宙客串 · {guests.map((u) => UNI[u].zh).join('、')}</span>}
              {!isDaily && carried.hints + carried.shuffles + carried.coffee > 0 && (
                <span className="tag bank">
                  结转
                  {carried.hints > 0 && ` 提示+${carried.hints}`}
                  {carried.shuffles > 0 && ` 洗牌+${carried.shuffles}`}
                  {carried.coffee > 0 && ` 咖啡+${carried.coffee}`}
                </span>
              )}
            </div>
            <small className="rules">错误连接扣 {MISTAKE_PENALTY} 秒 · 连击越高，时间回补越多 · 剩余道具会结转到下一关</small>
            <div className="row">
              <button className="btn" onClick={onExit}>
                返回
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  audio.unlock();
                  lastMatch.current = 0;
                  setPhase('play');
                }}
              >
                开始
              </button>
            </div>
          </div>
        </div>
      )}
      {phase === 'pause' && (
        <div className="overlay">
          <div className="panel">
            <div className="eyebrow">PAUSED</div>
            <h2>{resume && run.pairsDone === resume.pairsDone && run.timeLeft === resume.timeLeft ? '继续上次的游戏' : '暂停'}</h2>
            <p>画面被红幕遮住了。准备好之后，继续。</p>
            <div className="row">
              <button className="btn" onClick={onExit}>
                {isDaily ? '离开' : '保存并离开'}
              </button>
              <button
                className="btn"
                onClick={() => {
                  discard.current = true;
                  if (!isDaily) writeRun(null);
                  onRetry();
                }}
              >
                重新开始本关
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  audio.unlock();
                  setPhase('play');
                }}
              >
                继续
              </button>
            </div>
          </div>
        </div>
      )}
      {phase === 'won' && result && (
        <div className="overlay">
          <div className="panel">
            <div className="eyebrow">{isDaily ? 'DAILY CASE COMPLETE' : 'COMPLETE'}</div>
            <h2>{isDaily ? '今日梦境已破' : '过关'}</h2>
            <div className="bigstar stars">
              {[1, 2, 3].map((i) => (
                <span key={i} className={i <= result.stars ? '' : 'off'}>
                  ★
                </span>
              ))}
            </div>
            <p>
              得分 <b style={{ color: '#ffd9a8', fontSize: '1.3em' }}>{result.score}</b>
              <br />
              <span style={{ fontSize: '.85em', opacity: 0.8 }}>
                时间奖励 +{result.bonus} · 最高连击 ×{Math.min(run.maxCombo, COMBO_CAP)} · 失误 {run.mistakes} 次（每次 −{MISTAKE_PENALTY} 秒）
              </span>
            </p>
            {isDaily ? (
              <div className="carry-note">
                今日挑战已记录。明天会出现新的梦境。
              </div>
            ) : (
              <div className="carry-note">
                {result.carry.hints + result.carry.shuffles + result.carry.coffee > 0
                  ? `下一关结转：提示 ${result.carry.hints} · 洗牌 ${result.carry.shuffles} · 咖啡 ${result.carry.coffee}`
                  : '本关道具已用完，下一关不结转'}
              </div>
            )}
            {result.creditsEarned > 0 && (() => {
              const target = nextRedeemTarget(profile.credits, profile.seen, profile.unlockedSprites);
              return (
                <div className="settle-ticket-box">
                  <div className="settle-ticket-gain">
                    <span className="ticket-mark">{TICKET_SYMBOL}</span>
                    <b>+{result.creditsEarned}</b>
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
            {result.cameoId && hasSprite(result.cameoId) && (
              <div className="game-won-cameo" aria-label={`${CHAR_MAP[result.cameoId]?.zh ?? result.cameoId} 亮相庆祝`}>
                <SpriteCameo id={result.cameoId} variant={SPRITE_MAP[result.cameoId].motion} size={86} loop />
              </div>
            )}
            {result.found.length > 0 && (
              <>
                <div className="eyebrow">本关新收录的角色</div>
                <div className="found-row">
                  {result.found.map((t) => (
                    <div className="mini" key={t} style={{ borderColor: UNI[CHAR_MAP[t].u].color }} title={CHAR_MAP[t].zh}>
                      <Portrait id={t} className="art" />
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="row">
              <button className="btn" onClick={onExit}>
                {isDaily ? '返回' : '关卡'}
              </button>
              <button className="btn" onClick={() => setSharing(true)}>
                分享战绩
              </button>
              <button className="btn" onClick={onRetry}>
                再玩一次
              </button>
              {!isDaily && (levelId < LEVELS.length ? (
                <button className="btn primary" onClick={() => onNext(levelId + 1)}>
                  下一关 →
                </button>
              ) : (
                <button className="btn primary" onClick={onExit}>
                  通关 · 返回
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {sharing && result && (
        <ShareCard
          info={{
            kind: 'link',
            title: isDaily ? `今日梦境 · ${level.zh}` : `第 ${levelId} 关 · ${level.zh}`,
            subtitle: level.en,
            score: result.score,
            stars: result.stars,
            lines: [`剩余 ${Math.round(result.timeLeft)} 秒 · 最高连击 ×${Math.min(result.combo, COMBO_CAP)}`, `失误 ${result.mistakes} 次`],
            date: dailyKey ?? dateKey(),
            shareText: isDaily ? dailyResultShareText({ date: dailyKey ?? dateKey(), mode: 'link', score: result.score }) : undefined,
          }}
          onClose={() => setSharing(false)}
        />
      )}
      {phase === 'lost' && (
        <div className="overlay">
          <div className="panel">
            <div className="eyebrow">TIME'S UP</div>
            <h2>时间耗尽</h2>
            <p>钟声停了。剩下 {run.pairsTotal - run.pairsDone} 对没有连上。<br />“我们都在梦里。”再试一次吧。</p>
            <div className="row">
              <button className="btn" onClick={onExit}>
                {isDaily ? '返回' : '关卡'}
              </button>
              <button className="btn primary" onClick={onRetry}>
                再试一次
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
