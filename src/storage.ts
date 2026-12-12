import type { Bank, Run } from './game';
import { emptyProgress, normalizeProgress, type Progress } from './progress';

export interface Settings {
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
  settings: { cardSize: 64, auto: true, music: true, musicVol: 0.6, sfxVol: 0.7, track: 0, fxScanlines: false, safeArea: true, reduceMotion: false },
  bank: { hints: 0, shuffles: 0, coffee: 0 },
  progress: emptyProgress(),
  recent: [],
  tutorialSeen: [],
});

/**
 * 把任意来源的存档数据补全为当前结构（v1 → v2 迁移）。
 * - 缺失的字段使用默认值，已有字段保留
 * - v1 没有逐关记录：由旧的星级与最高分补出近似进度
 * - 非法数据（非对象）退回默认存档
 */
export function normalizeSave(input: unknown): Save {
  const base = defaultSave();
  const d = (input && typeof input === 'object' ? input : {}) as Partial<Save>;
  const merged = {
    ...base,
    ...d,
    settings: { ...base.settings, ...(d.settings || {}) },
    bank: { ...base.bank, ...(d.bank || {}) },
  };
  return {
    ...merged,
    v: 3,
    progress: normalizeProgress(d.progress, { stars: merged.stars, best: merged.best }),
    recent: normalizeRecent(d.recent),
    tutorialSeen: Array.isArray(d.tutorialSeen) ? d.tutorialSeen.filter((x) => typeof x === 'string').slice(0, 20) : [],
  } as Save;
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
  return out.sort((a, b) => b.at - a.at).slice(0, MAX_RECENT * 2);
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

export function loadRun(): Run | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Run;
    if (!r || !Array.isArray(r.grid)) return null;
    return r;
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
  const daily = save.progress.daily.cleared.length;
  if (levels === 0 && seen === 0 && daily === 0 && save.recent.length === 0) {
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
