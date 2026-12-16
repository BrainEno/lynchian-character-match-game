/**
 * 每日挑战：同一个日期，所有玩家得到同一关、同一张棋盘。
 *
 * 日期按玩家本地时间划分（YYYY-MM-DD），种子由日期字符串派生，
 * 因此离线也能复现，不需要任何服务器。
 */
import { LEVELS, type Level } from './levels';
import { buildGridWithOrder, type Built } from './game';
import { hashSeed, seededRand } from './rng';

const pad = (n: number) => String(n).padStart(2, '0');

/** 本地日期的 YYYY-MM-DD 字符串 */
export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isDateKey(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/**
 * 梦境日志只允许重玩今天及过去的每日挑战。
 * 日期格式和日历有效性都要验证，避免字符串比较让 2026-99-99 这类值通过。
 */
export function isReplayableDailyKey(key: unknown, today: string = dateKey()): key is string {
  return isDateKey(key) && isDateKey(today) && key <= today;
}

/** 两个日期相差的天数（b - a）。按 UTC 计算，避免夏令时造成的偏差 */
export function dayDiff(a: string, b: string): number {
  const toUtc = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86400000);
}

/** 某个日期的后一天 */
export function nextKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** 某个月份（YYYY-MM）的前一个月 / 后一个月 */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}`;
}

/** 某个日期的前一天 */
export function previousKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - 1));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export interface DailyPlan {
  levelId: number;
  seed: number;
}

/**
 * 每日连连看只从最初收录的 40 个关卡里抽取。
 *
 * 之后无论再追加多少新关卡，每一天对应的关卡都不会改变——
 * 否则同一天里，更新前玩到的「今日梦境」和更新后就不再是同一张棋盘。
 */
const DAILY_POOL = LEVELS.slice(0, 40);

/** 由日期决定使用哪一关、哪个种子。同一日期永远得到同一结果 */
export function dailyPlan(key: string): DailyPlan {
  const seed = hashSeed(`lynchlink-daily:${key}`);
  const level = DAILY_POOL[seed % DAILY_POOL.length];
  return { levelId: level.id, seed };
}

export interface DailyBoard extends Built {
  key: string;
  level: Level;
  seed: number;
}

/** 生成某一天的棋盘（确定性）。时限、道具与普通关卡一致 */
export function dailyBoard(key: string): DailyBoard {
  const plan = dailyPlan(key);
  const level = LEVELS.find((l) => l.id === plan.levelId);
  if (!level) throw new Error(`每日挑战：找不到第 ${plan.levelId} 关`);
  const built = buildGridWithOrder(level, seededRand(plan.seed));
  return { ...built, key, level, seed: plan.seed };
}

/** 把棋盘的「类型 + 位置」压缩成一串指纹，便于比较两张棋盘是否相同 */
export function boardFingerprint(grid: Built['grid']): string {
  return grid
    .map((row) => row.map((c) => (c ? (c.wall ? '#' : `${c.t}${c.veil ? '?' : ''}`) : '.')).join('|'))
    .join('/');
}

export type DailyMemorySizeId = '4x3' | '4x4' | '4x5' | '4x6' | '6x4' | '6x5';

export interface DailyMemoryPlan {
  sizeId: DailyMemorySizeId;
  seed: number;
}

export function dailyMemoryPlan(key: string): DailyMemoryPlan {
  const seed = hashSeed(`lynchlink-daily-memory:${key}`);
  // 每日挑战偏向中等难度：不会抽到 18 对的深渊牌桌，免得手机上做不完
  const sizeIds: DailyMemoryPlan['sizeId'][] = ['4x3', '4x4', '4x5', '4x6', '6x4', '6x5'];
  return { sizeId: sizeIds[seed % sizeIds.length], seed };
}

/** 每日案卷的种子：同一天所有玩家遇到同一组证据 */
export function dailyDossierSeed(key: string): number {
  return hashSeed(`lynchlink-daily-dossier:${key}`);
}

/** 每日挑战的完成情况：四种玩法各自记账，页脚与菜单共用 */
export function dailyDoneSummary(p: {
  daily: { cleared: string[]; quizCleared?: string[]; memoryCleared?: string[]; dossierCleared?: string[] };
}, key: string) {
  const items = [
    { id: 'link', label: '连连看', done: p.daily.cleared.includes(key) },
    { id: 'quiz', label: '指认', done: (p.daily.quizCleared ?? []).includes(key) },
    { id: 'memory', label: '翻牌', done: (p.daily.memoryCleared ?? []).includes(key) },
    { id: 'dossier', label: '案卷', done: (p.daily.dossierCleared ?? []).includes(key) },
  ];
  return { items, done: items.filter((i) => i.done).length, total: items.length };
}

export interface DailyQuizPlan {
  seed: number;
}

export function dailyQuizPlan(key: string): DailyQuizPlan {
  const seed = hashSeed(`lynchlink-daily-quiz:${key}`);
  return { seed };
}
