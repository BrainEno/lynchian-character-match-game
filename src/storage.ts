import { CHAR_MAP } from './data/characters';
import { calcLoginReward } from './data/economy';
import { LEVELS } from './levels';
import { countTiles, type Bank, type Cell, type Grid, type Run, type Tile } from './game';
import { emptyProgress, normalizeProgress, type Progress } from './progress';
import { TRACKS } from './audio';

export interface Settings {
  /** 界面语言：zh（中文）/ en（English） */
  lang?: 'zh' | 'en';
  cardSize: number;
  auto: boolean;
  music: boolean;
  musicVol: number;
  sfxVol: number;
  track: number;
  /** 电视滤镜：扫描线 + 胶片颗粒（默认关闭，避免在手机/iOS 上造成屏闪与不适） */
  fxScanlines?: boolean;
  /** 屏幕安全区适配（iPhone 刘海 / 灵动岛 / 底部小白条） */
  safeArea?: boolean;
  /** 降低动态效果（尊重系统 prefers-reduced-motion） */
  reduceMotion?: boolean;
}

/** 一条「最近战绩」：四种玩法共用，用于分享与回看 */
export interface RecentRun {
  kind: 'link' | 'dossier' | 'quiz' | 'memory';
  /** 展示用标题 */
  title: string;
  sub?: string;
  score: number;
  stars?: number;
  lines: string[];
  /** YYYY-MM-DD */
  date: string;
  /** 时间戳，用于排序与去重 */
  at: number;
}

/** 每种玩法最多保留多少条战绩 */
export const MAX_RECENT = 12;

export interface Save {
  /** 3：新增 recent（最近战绩）与按玩法统计的每日完成记录。v1/v2 存档读取时自动迁移 */
  v: 3;
  unlocked: number;
  stars: Record<number, number>;
  best: Record<number, number>;
  seen: Record<string, number>;
  plays: number;
  settings: Settings;
  /** 道具结转库：通关后剩余的道具，下一关开局带入 */
  bank: Bank;
  /** 长期进度：逐关记录、每日挑战连续天数（见 progress.ts） */
  progress: Progress;
  /** 最近战绩（新的在前），用于「回看 / 分享」 */
  recent: RecentRun[];
  /** 关于页记录：是否看过玩法说明 */
  tutorialSeen?: string[];
  /** 梦境票余额（用于兑换典藏角色红幕动态演出） */
  credits: number;
  /** 已兑换动态雪碧图的角色 ID 列表（一处兑换，全模式播放） */
  unlockedSprites: string[];
  /** 上次每日登录签到日期（YYYY-MM-DD） */
  lastLoginDate: string;
  /** 连续登录天数 */
  loginStreak: number;
}

// 键名保持 v1 不变，避免已有玩家的存档丢失；结构版本由 Save.v 区分
const SAVE_KEY = 'lynchlink.save.v1';
const RUN_KEY = 'lynchlink.run.v1';

export const defaultSave = (): Save => ({
  v: 3,
  unlocked: 1,
  stars: {},
  best: {},
  seen: {},
  plays: 0,
  settings: { lang: 'zh', cardSize: 64, auto: true, music: true, musicVol: 0.6, sfxVol: 0.7, track: 0, fxScanlines: false, safeArea: true, reduceMotion: false },
  bank: { hints: 0, shuffles: 0, coffee: 0 },
  progress: emptyProgress(),
  recent: [],
  tutorialSeen: [],
  credits: 0,
  unlockedSprites: [],
  lastLoginDate: '',
  loginStreak: 0,
});

const int = (x: unknown, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER): number => {
  if (typeof x !== 'number' || !Number.isFinite(x)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(x)));
};

/** 星级：只保留正整数关卡键与 0–3 的整数星数（0 星不保存） */
function sanitizeStars(raw: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (!Number.isInteger(id) || id <= 0) continue;
    const stars = int(v, 0, 0, 3);
    if (stars > 0) out[id] = stars;
  }
  return out;
}

/** 最高分：只保留正整数关卡键与非负整数分 */
function sanitizeBest(raw: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (!Number.isInteger(id) || id <= 0) continue;
    const best = int(v, 0);
    if (best > 0) out[id] = best;
  }
  return out;
}

/** 角色收录：键必须是非空字符串，次数取正整数（0 次不算收录） */
function sanitizeSeen(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!k) continue;
    const n = int(v, 0);
    if (n > 0) out[k] = n;
  }
  return out;
}

function sanitizeSettings(base: Settings, raw: unknown): Settings {
  const d = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Partial<Settings>;
  const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
  return {
    lang: d.lang === 'en' ? 'en' : 'zh',
    cardSize: int(d.cardSize, base.cardSize, 24, 110),
    auto: bool(d.auto, base.auto),
    music: bool(d.music, base.music),
    musicVol: typeof d.musicVol === 'number' && Number.isFinite(d.musicVol) ? Math.min(1, Math.max(0, d.musicVol)) : base.musicVol,
    sfxVol: typeof d.sfxVol === 'number' && Number.isFinite(d.sfxVol) ? Math.min(1, Math.max(0, d.sfxVol)) : base.sfxVol,
    track: int(d.track, base.track, 0, Math.max(0, TRACKS.length - 1)),
    fxScanlines: bool(d.fxScanlines, base.fxScanlines === true),
    safeArea: bool(d.safeArea, base.safeArea !== false),
    reduceMotion: bool(d.reduceMotion, base.reduceMotion === true),
  };
}

function sanitizeBank(base: Bank, raw: unknown): Bank {
  const d = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Partial<Bank>;
  return {
    hints: int(d.hints, base.hints, 0, 9),
    shuffles: int(d.shuffles, base.shuffles, 0, 9),
    coffee: int(d.coffee, base.coffee, 0, 9),
  };
}

/**
 * 把任意来源的存档数据补全为当前结构（v1 → v2 迁移）。
 * - 缺失的字段使用默认值，已有字段保留
 * - v1 没有逐关记录：由旧的星级与最高分补出近似进度
 * - 非法字段（类型不对、越界、非对象）逐项清洗，坏数据不会让界面崩溃
 */
export function normalizeSave(input: unknown): Save {
  const base = defaultSave();
  const d = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Partial<Save>;
  const stars = sanitizeStars(d.stars);
  const best = sanitizeBest(d.best);
  const unlocked = int(d.unlocked, base.unlocked, 1, Math.max(1, LEVELS.length));
  return {
    ...base,
    v: 3,
    unlocked,
    stars,
    best,
    seen: sanitizeSeen(d.seen),
    plays: int(d.plays, 0),
    settings: sanitizeSettings(base.settings, d.settings),
    bank: sanitizeBank(base.bank, d.bank),
    progress: normalizeProgress(d.progress, { stars, best }),
    recent: normalizeRecent(d.recent),
    tutorialSeen: Array.isArray(d.tutorialSeen) ? d.tutorialSeen.filter((x) => typeof x === 'string').slice(0, 20) : [],
    credits: int(d.credits, 0, 0, 999999),
    unlockedSprites: Array.isArray(d.unlockedSprites)
      ? Array.from(new Set(d.unlockedSprites.filter((x): x is string => typeof x === 'string' && x.length > 0)))
      : [],
    lastLoginDate: typeof d.lastLoginDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.lastLoginDate) ? d.lastLoginDate : '',
    loginStreak: int(d.loginStreak, 0, 0, 9999),
  };
}

/** 增加梦境票 */
export function addCredits(s: Save, amount: number): Save {
  if (!Number.isFinite(amount) || amount <= 0) return s;
  return { ...s, credits: Math.min(999999, Math.max(0, Math.floor(s.credits + amount))) };
}

/** 用梦境票兑换某角色的专属动态雪碧图（幂等） */
export function redeemSprite(s: Save, id: string, cost: number): Save {
  if (s.unlockedSprites.includes(id)) return s;
  if (cost < 0 || s.credits < cost) return s;
  return {
    ...s,
    credits: s.credits - cost,
    unlockedSprites: [...s.unlockedSprites, id],
  };
}

function isPrevDay(prev: string, today: string): boolean {
  if (!prev || !/^\d{4}-\d{2}-\d{2}$/.test(prev) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return false;
  const a = new Date(`${prev}T00:00:00Z`).getTime();
  const b = new Date(`${today}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400000) === 1;
}

/** 每日登录签到发放梦境票（同一天幂等，返回 null 表示今日已领） */
export function claimDailyLogin(s: Save, today: string): { save: Save; reward: number; streak: number } | null {
  if (s.lastLoginDate === today) return null;
  const streak = isPrevDay(s.lastLoginDate, today) ? s.loginStreak + 1 : 1;
  const reward = calcLoginReward(streak);
  return {
    save: {
      ...s,
      credits: Math.min(999999, s.credits + reward),
      lastLoginDate: today,
      loginStreak: streak,
    },
    reward,
    streak,
  };
}

/** 校验并裁掉过量的战绩记录；坏数据不会污染存档 */
export function normalizeRecent(raw: unknown): RecentRun[] {
  if (!Array.isArray(raw)) return [];
  const kinds = new Set(['link', 'dossier', 'quiz', 'memory']);
  const out: RecentRun[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Partial<RecentRun>;
    if (typeof r.kind !== 'string' || !kinds.has(r.kind)) continue;
    if (typeof r.title !== 'string' || !r.title) continue;
    const score = Number(r.score);
    out.push({
      kind: r.kind as RecentRun['kind'],
      title: r.title.slice(0, 40),
      sub: typeof r.sub === 'string' ? r.sub.slice(0, 60) : undefined,
      score: Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
      stars: typeof r.stars === 'number' ? Math.max(0, Math.min(3, Math.floor(r.stars))) : undefined,
      lines: Array.isArray(r.lines) ? r.lines.filter((l) => typeof l === 'string').map((l) => l.slice(0, 60)).slice(0, 5) : [],
      date: typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : '',
      at: Number.isFinite(Number(r.at)) ? Number(r.at) : 0,
    });
  }
  return out.sort((a, b) => b.at - a.at).slice(0, MAX_RECENT);
}

/** 记一条战绩：同一个玩法 + 同一标题 + 同一天，只保留更高分的那次 */
export function addRecent(s: Save, run: Omit<RecentRun, 'at'>): Save {
  const at = Date.now();
  const rest = s.recent.filter((r) => !(r.kind === run.kind && r.title === run.title && r.date === run.date));
  const same = s.recent.find((r) => r.kind === run.kind && r.title === run.title && r.date === run.date);
  const keep = same && same.score > run.score ? same : { ...run, at };
  const next = [{ ...keep, at }, ...rest].sort((a, b) => b.at - a.at).slice(0, MAX_RECENT);
  return { ...s, recent: next };
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return normalizeSave(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

export function writeSave(s: Save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/**
 * 校验并修复一份存档里的「未完成对局」。
 *
 * 存档可能来自旧版本（关卡尺寸已变）、被手动改坏，或写到一半：
 * - 关卡 id 必须存在；棋盘尺寸必须与关卡一致
 * - 每个格子只能是空位、立柱或一个合法的角色牌（角色存在、id 不重复）
 * - 每种角色的数量必须是偶数（否则这局永远清不完）
 * 任何一条不满足就丢弃这份存档（返回 null），避免读档后关卡卡死或崩溃。
 */
export function sanitizeRun(raw: unknown): Run | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Partial<Run>;
  const levelId = Number(r.levelId);
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > LEVELS.length) return null;
  const level = LEVELS[levelId - 1];
  if (!Array.isArray(r.grid) || r.grid.length !== level.rows) return null;
  const ids = new Set<number>();
  const grid: Grid = [];
  for (const row of r.grid) {
    if (!Array.isArray(row) || row.length !== level.cols) return null;
    const out: Cell[] = [];
    for (const cell of row) {
      if (cell === null || cell === undefined) {
        out.push(null);
        continue;
      }
      if (typeof cell !== 'object') return null;
      const t = cell as Partial<Tile>;
      if (typeof t.id !== 'number' || !Number.isFinite(t.id) || ids.has(t.id)) return null;
      ids.add(t.id);
      if (t.wall === true) {
        out.push({ id: t.id, t: '#', veil: false, wall: true });
        continue;
      }
      if (typeof t.t !== 'string' || !CHAR_MAP[t.t]) return null;
      out.push({ id: t.id, t: t.t, veil: t.veil === true });
    }
    grid.push(out);
  }
  const tiles = countTiles(grid);
  if (tiles <= 0) return null;
  const counts = new Map<string, number>();
  grid.forEach((row) =>
    row.forEach((c) => {
      if (c && !c.wall) counts.set(c.t, (counts.get(c.t) ?? 0) + 1);
    }),
  );
  for (const n of counts.values()) if (n % 2 !== 0) return null;

  const timeLeft = typeof r.timeLeft === 'number' && Number.isFinite(r.timeLeft) ? r.timeLeft : 0;
  if (timeLeft <= 0) return null;
  const totalTime = Math.max(timeLeft, typeof r.totalTime === 'number' && Number.isFinite(r.totalTime) ? r.totalTime : timeLeft);
  const found = Array.isArray(r.found) ? r.found.filter((x): x is string => typeof x === 'string' && !!CHAR_MAP[x]) : [];
  const carried = sanitizeBank({ hints: 0, shuffles: 0, coffee: 0 }, r.carried);
  return {
    levelId,
    grid,
    timeLeft,
    totalTime,
    score: int(r.score, 0),
    combo: int(r.combo, 0),
    maxCombo: Math.max(int(r.combo, 0), int(r.maxCombo, 0)),
    hints: int(r.hints, 0),
    shuffles: int(r.shuffles, 0),
    coffee: int(r.coffee, 0),
    pairsDone: int(r.pairsDone, 0, 0, tiles / 2),
    pairsTotal: tiles / 2,
    mistakes: int(r.mistakes, 0),
    found,
    carried,
  };
}

export function loadRun(): Run | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    return sanitizeRun(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeRun(r: Run | null) {
  try {
    if (r) localStorage.setItem(RUN_KEY, JSON.stringify(r));
    else localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}

/** 导出存档文本（带应用标识，便于导入时校验） */
export function exportSaveText(s: Save): string {
  return JSON.stringify({ app: 'the-red-room', kind: 'save', v: s.v, exportedAt: new Date().toISOString(), save: s }, null, 2);
}

export type ImportResult =
  | { ok: true; save: Save; summary: { levels: number; seen: number; daily: number; recent: number } }
  | { ok: false; reason: string };

/** 从文本导入存档：宽松解析 + 完整校验，绝不把坏数据写进存档 */
export function importSaveText(text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: '不是合法的 JSON 文本' };
  }
  const box = raw as { app?: string; kind?: string; save?: unknown };
  const payload = box && typeof box === 'object' && 'save' in box ? box.save : raw;
  if (!payload || typeof payload !== 'object') return { ok: false, reason: '文件里没有存档数据' };
  const save = normalizeSave(payload);
  // 至少要有一点像样的进度，避免导入一个空壳把原有存档冲掉
  const levels = Object.keys(save.progress.levels).length;
  const seen = Object.keys(save.seen).length;
  const d = save.progress.daily;
  const daily = new Set([
    ...d.cleared,
    ...(d.quizCleared ?? []),
    ...(d.memoryCleared ?? []),
    ...(d.dossierCleared ?? []),
  ]).size;
  const played =
    save.progress.quiz.rounds > 0 ||
    save.progress.memory.games > 0 ||
    save.progress.dossier.rounds > 0 ||
    save.plays > 0;
  if (levels === 0 && seen === 0 && daily === 0 && save.recent.length === 0 && !played) {
    return { ok: false, reason: '这份存档看起来是空的，已拒绝覆盖' };
  }
  return { ok: true, save, summary: { levels, seen, daily, recent: save.recent.length } };
}

export function resetAll() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}
