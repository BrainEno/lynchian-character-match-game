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
  streak: number; // 截至最近一次通关的连续天数（连连看每日）
  longest: number; // 历史最长连续天数（连连看每日）
  last: string | null; // 最近一次完成每日挑战的日期（YYYY-MM-DD）
  cleared: string[]; // 连连看每日完成过的日期（按时间顺序，最多 MAX_DAILY_HISTORY 条）
  quizCleared?: string[]; // 档案指认每日完成过的日期
  memoryCleared?: string[]; // 翻牌每日完成过的日期
  dossierCleared?: string[]; // 每日案卷完成过的日期
}

export interface QuizState {
  bestScore: number;
  bestStreak: number;
  rounds: number;
  correct: number;
}

export interface MemoryBest {
  moves: number;
  seconds: number;
  stars: number;
}

export interface MemoryState {
  best: Record<string, MemoryBest>;
  games: number;
  wins: number;
}

export interface DossierState {
  bestScore: number;
  bestStreak: number;
  wins: number; // 累计完成「一桩命案」的次数
  rounds: number; // 累计出题数
  correct: number; // 累计答对数
}

/** 日历用：某一天完成了哪些玩法 */
export type DailyKind = 'link' | 'quiz' | 'memory' | 'dossier';

export interface CalCell {
  date: string;
  /** 该日完成了哪几种玩法（按 link / quiz / memory / dossier 顺序） */
  done: DailyKind[];
  /** 是否是这个月的「今天」 */
  today: boolean;
  /** 该日四种都完成 */
  perfect: boolean;
}

/** 某月（YYYY-MM）的日历网格（周一开头）：含前后补位，方便直接排版成 7 列 */
export function calendarMonth(d: DailyState, month: string, today: string): CalCell[] {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return [];
  const year = Number(m[1]);
  const mon = Number(m[2]);
  if (mon < 1 || mon > 12) return [];
  const first = new Date(Date.UTC(year, mon - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  // 周一开头的网格：getUTCDay() 里 0 = 周日，这里换成 0 = 周一
  const lead = (first.getUTCDay() + 6) % 7;
  const sets = {
    link: new Set(d.cleared ?? []),
    quiz: new Set(d.quizCleared ?? []),
    memory: new Set(d.memoryCleared ?? []),
    dossier: new Set(d.dossierCleared ?? []),
  };
  const cells: CalCell[] = [];
  for (let i = 0; i < lead; i++) cells.push({ date: '', done: [], today: false, perfect: false });
  for (let day = 1; day <= daysInMonth; day++) {
    const date = `${year}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const done: DailyKind[] = [];
    if (sets.link.has(date)) done.push('link');
    if (sets.quiz.has(date)) done.push('quiz');
    if (sets.memory.has(date)) done.push('memory');
    if (sets.dossier.has(date)) done.push('dossier');
    cells.push({ date, done, today: date === today, perfect: done.length === 4 });
  }
  while (cells.length % 7 !== 0) cells.push({ date: '', done: [], today: false, perfect: false });
  return cells;
}

/** 某月里完成全部四种玩法的天数 */
export function perfectDays(d: DailyState, month: string): number {
  const all = (d.dossierCleared ?? []).filter((x) => x.startsWith(month) && (d.cleared ?? []).includes(x));
  return all.filter((x) => (d.quizCleared ?? []).includes(x) && (d.memoryCleared ?? []).includes(x)).length;
}

/** 连续「全清」天数：从今天往前数（今天还没全清就从昨天开始） */
export function perfectStreak(d: DailyState, today: string): number {
  const sets = [
    new Set(d.dossierCleared ?? []),
    new Set(d.cleared ?? []),
    new Set(d.quizCleared ?? []),
    new Set(d.memoryCleared ?? []),
  ];
  const complete = (k: string) => sets.every((s) => s.has(k));
  let cursor = today;
  if (!complete(cursor)) cursor = previousKeySafe(cursor);
  let n = 0;
  while (complete(cursor) && n < 400) {
    n++;
    cursor = previousKeySafe(cursor);
  }
  return n;
}

function previousKeySafe(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

export interface Progress {
  levels: Record<number, LevelRecord>;
  daily: DailyState;
  quiz: QuizState;
  memory: MemoryState;
  dossier: DossierState;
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

export const emptyDaily = (): DailyState => ({
  streak: 0,
  longest: 0,
  last: null,
  cleared: [],
  quizCleared: [],
  memoryCleared: [],
  dossierCleared: [],
});

export const emptyQuiz = (): QuizState => ({ bestScore: 0, bestStreak: 0, rounds: 0, correct: 0 });

export const emptyMemory = (): MemoryState => ({ best: {}, games: 0, wins: 0 });

export const emptyDossier = (): DossierState => ({ bestScore: 0, bestStreak: 0, wins: 0, rounds: 0, correct: 0 });

export const emptyProgress = (): Progress => ({
  levels: {},
  daily: emptyDaily(),
  quiz: emptyQuiz(),
  memory: emptyMemory(),
  dossier: emptyDossier(),
});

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
    ...d,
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

export function markDailyQuiz(d: DailyState, date: string): DailyState {
  if (!isDateKey(date)) return d;
  const list = d.quizCleared ?? [];
  if (list.includes(date)) return d;
  return { ...d, quizCleared: [...list, date].slice(-MAX_DAILY_HISTORY) };
}

export function markDailyMemory(d: DailyState, date: string): DailyState {
  if (!isDateKey(date)) return d;
  const list = d.memoryCleared ?? [];
  if (list.includes(date)) return d;
  return { ...d, memoryCleared: [...list, date].slice(-MAX_DAILY_HISTORY) };
}

export function markDailyDossier(d: DailyState, date: string): DailyState {
  if (!isDateKey(date)) return d;
  const list = d.dossierCleared ?? [];
  if (list.includes(date)) return d;
  return { ...d, dossierCleared: [...list, date].slice(-MAX_DAILY_HISTORY) };
}

export const dailyQuizDoneOn = (d: DailyState, today: string): boolean => (d.quizCleared ?? []).includes(today);
export const dailyDossierDoneOn = (d: DailyState, today: string): boolean => (d.dossierCleared ?? []).includes(today);
export const dailyMemoryDoneOn = (d: DailyState, today: string): boolean => (d.memoryCleared ?? []).includes(today);

export interface QuizResultInput {
  score: number;
  streak: number;
  rounds: number;
  correct: number;
}

export function applyQuizResult(p: Progress, r: QuizResultInput): Progress {
  const prev = p.quiz ?? emptyQuiz();
  return {
    ...p,
    quiz: {
      bestScore: Math.max(prev.bestScore, Math.floor(num(r.score))),
      bestStreak: Math.max(prev.bestStreak, Math.floor(num(r.streak))),
      rounds: prev.rounds + Math.max(0, Math.floor(num(r.rounds))),
      correct: prev.correct + Math.max(0, Math.floor(num(r.correct))),
    },
  };
}

export interface MemoryResultInput {
  size: string;
  won: boolean;
  moves: number;
  seconds: number;
  stars: number;
}

export function applyMemoryResult(p: Progress, r: MemoryResultInput): Progress {
  const prev = p.memory ?? emptyMemory();
  const best = { ...prev.best };
  if (r.won) {
    const cur = best[r.size];
    const next: MemoryBest = {
      moves: Math.max(0, Math.floor(num(r.moves))),
      seconds: Math.max(0, Math.floor(num(r.seconds))),
      stars: Math.max(0, Math.min(3, Math.floor(num(r.stars)))),
    };
    if (!cur || next.stars > cur.stars || (next.stars === cur.stars && next.moves < cur.moves) || (next.stars === cur.stars && next.moves === cur.moves && next.seconds < cur.seconds)) {
      best[r.size] = next;
    }
  }
  return {
    ...p,
    memory: {
      best,
      games: prev.games + 1,
      wins: prev.wins + (r.won ? 1 : 0),
    },
  };
}

export interface DossierResultInput {
  won: boolean;
  score: number;
  streak: number;
  rounds: number;
  correct: number;
}

/** 记录一局「一桩命案」的结算 */
export function applyDossierResult(p: Progress, r: DossierResultInput): Progress {
  const prev = p.dossier ?? emptyDossier();
  return {
    ...p,
    dossier: {
      bestScore: Math.max(prev.bestScore, Math.floor(num(r.score))),
      bestStreak: Math.max(prev.bestStreak, Math.floor(num(r.streak))),
      wins: prev.wins + (r.won ? 1 : 0),
      rounds: prev.rounds + Math.max(0, Math.floor(num(r.rounds))),
      correct: prev.correct + Math.max(0, Math.floor(num(r.correct))),
    },
  };
}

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
  const quizCleared = Array.isArray(o.quizCleared) ? o.quizCleared.filter(isDateKey) : [];
  const memoryCleared = Array.isArray(o.memoryCleared) ? o.memoryCleared.filter(isDateKey) : [];
  const dossierCleared = Array.isArray(o.dossierCleared) ? o.dossierCleared.filter(isDateKey) : [];
  const last = isDateKey(o.last) ? o.last : null;
  return {
    streak: Math.floor(num(o.streak)),
    longest: Math.floor(num(o.longest)),
    last,
    cleared: cleared.slice(-MAX_DAILY_HISTORY),
    quizCleared: quizCleared.slice(-MAX_DAILY_HISTORY),
    memoryCleared: memoryCleared.slice(-MAX_DAILY_HISTORY),
    dossierCleared: dossierCleared.slice(-MAX_DAILY_HISTORY),
  };
}

function normalizeQuiz(x: unknown): QuizState {
  if (!x || typeof x !== 'object') return emptyQuiz();
  const o = x as Record<string, unknown>;
  return {
    bestScore: Math.floor(num(o.bestScore)),
    bestStreak: Math.floor(num(o.bestStreak)),
    rounds: Math.floor(num(o.rounds)),
    correct: Math.floor(num(o.correct)),
  };
}

function normalizeMemory(x: unknown): MemoryState {
  if (!x || typeof x !== 'object') return emptyMemory();
  const o = x as Record<string, unknown>;
  const best: Record<string, MemoryBest> = {};
  if (o.best && typeof o.best === 'object') {
    for (const [k, v] of Object.entries(o.best as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const r = v as Record<string, unknown>;
      best[k] = {
        moves: Math.floor(num(r.moves)),
        seconds: Math.floor(num(r.seconds)),
        stars: Math.max(0, Math.min(3, Math.floor(num(r.stars)))),
      };
    }
  }
  return {
    best,
    games: Math.floor(num(o.games)),
    wins: Math.floor(num(o.wins)),
  };
}

/**
 * 校验并补全进度数据。
 * legacy 为旧版存档中的星级与最高分（v1 没有逐局记录）：
 * 只为缺失的关卡补一条近似记录，已存在的记录优先。
 */
export function normalizeDossier(raw: unknown): DossierState {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Partial<DossierState>;
  return {
    bestScore: Math.max(0, Math.floor(num(d.bestScore))),
    bestStreak: Math.max(0, Math.floor(num(d.bestStreak))),
    wins: Math.max(0, Math.floor(num(d.wins))),
    rounds: Math.max(0, Math.floor(num(d.rounds))),
    correct: Math.max(0, Math.floor(num(d.correct))),
  };
}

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
  const quiz = normalizeQuiz((raw as Progress | undefined)?.quiz);
  const memory = normalizeMemory((raw as Progress | undefined)?.memory);
  const dossier = normalizeDossier((raw as Progress | undefined)?.dossier);
  return { levels, daily, quiz, memory, dossier };
}
