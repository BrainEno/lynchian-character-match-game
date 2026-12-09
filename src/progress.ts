/**
 * 长期进度：每关的历史记录、每日挑战的连续天数、收藏的按宇宙统计。
 *
 * 全部是纯函数（不读写存储），便于测试；存档的读写与迁移见 storage.ts。
 * 收藏本身仍以 Save.seen（角色 id → 连过次数）为准，这里只做统计与汇总。
 */
import { CHARACTERS, UNIVERSES, type UniverseId } from './data/characters';
import { LEVELS } from './levels';
import { dayDiff, isDateKey } from './daily';

/** 每日挑战的历史最多保留的天数（约一年） */
export const MAX_DAILY_HISTORY = 366;

export interface LevelRecord {
  attempts: number; // 开局次数（含失败）
  clears: number; // 通关次数
  bestStars: number; // 最高星级（0–3）
  bestScore: number; // 最高结算分
  bestCombo: number; // 单局最高连击（含失败局）
  bestTimeLeft: number; // 通关时最多剩余秒数
}

export interface DailyState {
  streak: number; // 截至最近一次通关的连续天数
  longest: number; // 历史最长连续天数
  last: string | null; // 最近一次完成每日挑战的日期（YYYY-MM-DD）
  cleared: string[]; // 完成过的日期（按时间顺序，最多 MAX_DAILY_HISTORY 条）
}

export interface Progress {
  levels: Record<number, LevelRecord>;
  daily: DailyState;
}

export interface ResultInput {
  levelId: number;
  won: boolean;
  stars: number;
  score: number;
  maxCombo: number;
  timeLeft: number;
  /** 本局发生的日期（本地时区 YYYY-MM-DD） */
  date: string;
  /** 是否为每日挑战 */
  daily?: boolean;
}

export const emptyLevelRecord = (): LevelRecord => ({
  attempts: 0,
  clears: 0,
  bestStars: 0,
  bestScore: 0,
  bestCombo: 0,
  bestTimeLeft: 0,
});

export const emptyDaily = (): DailyState => ({ streak: 0, longest: 0, last: null, cleared: [] });

export const emptyProgress = (): Progress => ({ levels: {}, daily: emptyDaily() });

/** 记录一局的结果，返回新的进度（不修改原对象） */
export function applyResult(p: Progress, r: ResultInput): Progress {
  const prev = p.levels[r.levelId] ?? emptyLevelRecord();
  const stars = Math.max(0, Math.min(3, Math.floor(r.stars)));
  const rec: LevelRecord = {
    attempts: prev.attempts + 1,
    clears: prev.clears + (r.won ? 1 : 0),
    bestStars: r.won ? Math.max(prev.bestStars, stars) : prev.bestStars,
    bestScore: r.won ? Math.max(prev.bestScore, r.score) : prev.bestScore,
    bestCombo: Math.max(prev.bestCombo, r.maxCombo),
    bestTimeLeft: r.won ? Math.max(prev.bestTimeLeft, r.timeLeft) : prev.bestTimeLeft,
  };
  const next: Progress = { ...p, levels: { ...p.levels, [r.levelId]: rec } };
  if (r.won && r.daily) return { ...next, daily: markDaily(next.daily, r.date) };
  return next;
}

/**
 * 记录一次每日挑战通关。
 * - 同一天重复完成：不变化
 * - 时间回拨（日期早于最近一次）：不改写历史
 * - 与上次相隔一天：连续天数 +1，否则重新从 1 开始
 */
export function markDaily(d: DailyState, date: string): DailyState {
  if (!isDateKey(date)) return d;
  if (d.last !== null && dayDiff(d.last, date) <= 0) return d;
  const streak = d.last !== null && dayDiff(d.last, date) === 1 ? d.streak + 1 : 1;
  return {
    streak,
    longest: Math.max(d.longest, streak),
    last: date,
    cleared: [...d.cleared, date].slice(-MAX_DAILY_HISTORY),
  };
}

/** 截至 today，连续天数是否仍然有效（今天或昨天完成过才算） */
export function currentStreak(d: DailyState, today: string): number {
  if (d.last === null || !isDateKey(today)) return 0;
  const gap = dayDiff(d.last, today);
  return gap === 0 || gap === 1 ? d.streak : 0;
}

export const dailyDoneOn = (d: DailyState, today: string): boolean => d.last === today;

/** 收藏统计：总体与每个宇宙的收录进度 */
export interface CollectionStat {
  id: UniverseId;
  zh: string;
  en: string;
  have: number;
  total: number;
}

export function collectionByUniverse(seen: Record<string, number>): CollectionStat[] {
  return UNIVERSES.map((u) => {
    const members = CHARACTERS.filter((c) => c.u === u.id);
    return {
      id: u.id,
      zh: u.zh,
      en: u.en,
      have: members.filter((c) => (seen[c.id] ?? 0) > 0).length,
      total: members.length,
    };
  });
}

export function collectionSummary(seen: Record<string, number>) {
  const byUniverse = collectionByUniverse(seen);
  // 只统计真正存在的角色 id，避免存档里残留的旧 id 虚增进度
  const have = CHARACTERS.filter((c) => (seen[c.id] ?? 0) > 0).length;
  const total = CHARACTERS.length;
  return {
    have,
    total,
    percent: Math.round((have / total) * 100),
    complete: have === total,
    byUniverse,
    unknownIds: Object.keys(seen).filter((id) => !CHARACTERS.some((c) => c.id === id)).length,
  };
}

/** 关卡层面的汇总：通关关数、三星关数、总通关次数 */
export function levelSummary(p: Progress) {
  let cleared = 0;
  let threeStar = 0;
  let clears = 0;
  let attempts = 0;
  let starTotal = 0;
  for (const l of LEVELS) {
    const r = p.levels[l.id];
    if (!r) continue;
    attempts += r.attempts;
    clears += r.clears;
    if (r.clears > 0) cleared++;
    if (r.bestStars >= 3) threeStar++;
    starTotal += r.bestStars;
  }
  return {
    cleared,
    threeStar,
    clears,
    attempts,
    starTotal,
    starMax: LEVELS.length * 3,
    percent: Math.round((cleared / LEVELS.length) * 100),
  };
}

/* ------------------------------ 校验与迁移 ------------------------------ */

const num = (x: unknown, fallback = 0): number =>
  typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : fallback;

function normalizeRecord(x: unknown): LevelRecord {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return {
    attempts: Math.floor(num(o.attempts)),
    clears: Math.floor(num(o.clears)),
    bestStars: Math.min(3, Math.floor(num(o.bestStars))),
    bestScore: Math.floor(num(o.bestScore)),
    bestCombo: Math.floor(num(o.bestCombo)),
    bestTimeLeft: num(o.bestTimeLeft),
  };
}

function normalizeDaily(x: unknown): DailyState {
  if (!x || typeof x !== 'object') return emptyDaily();
  const o = x as Record<string, unknown>;
  const cleared = Array.isArray(o.cleared) ? o.cleared.filter(isDateKey) : [];
  const last = isDateKey(o.last) ? o.last : null;
  return {
    streak: Math.floor(num(o.streak)),
    longest: Math.floor(num(o.longest)),
    last,
    cleared: cleared.slice(-MAX_DAILY_HISTORY),
  };
}

/**
 * 校验并补全进度数据。
 * legacy 为旧版存档中的星级与最高分（v1 没有逐局记录）：
 * 只为缺失的关卡补一条近似记录，已存在的记录优先。
 */
export function normalizeProgress(
  raw: unknown,
  legacy: { stars?: Record<string, number>; best?: Record<string, number> } = {},
): Progress {
  const levels: Record<number, LevelRecord> = {};
  if (raw && typeof raw === 'object' && (raw as Progress).levels && typeof (raw as Progress).levels === 'object') {
    for (const [k, v] of Object.entries((raw as Progress).levels)) {
      const id = Number(k);
      if (Number.isInteger(id) && id > 0) levels[id] = normalizeRecord(v);
    }
  }
  const legacyIds = new Set([...Object.keys(legacy.stars ?? {}), ...Object.keys(legacy.best ?? {})]);
  for (const k of legacyIds) {
    const id = Number(k);
    if (!Number.isInteger(id) || id <= 0 || levels[id]) continue;
    const stars = Math.min(3, Math.floor(num(legacy.stars?.[k])));
    const score = Math.floor(num(legacy.best?.[k]));
    // 星级只会在通关后出现，因此有星级就说明至少通关过一次
    const clears = stars > 0 ? 1 : 0;
    levels[id] = { ...emptyLevelRecord(), attempts: clears, clears, bestStars: stars, bestScore: score };
  }
  const daily = normalizeDaily((raw as Progress | undefined)?.daily);
  return { levels, daily };
}
