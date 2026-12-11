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

export interface Save {
  /** 2：新增 progress（逐关记录与每日挑战）。v1 存档读取时自动迁移 */
  v: 2;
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
}

// 键名保持 v1 不变，避免已有玩家的存档丢失；结构版本由 Save.v 区分
const SAVE_KEY = 'lynchlink.save.v1';
const RUN_KEY = 'lynchlink.run.v1';

export const defaultSave = (): Save => ({
  v: 2,
  unlocked: 1,
  stars: {},
  best: {},
  seen: {},
  plays: 0,
  settings: { cardSize: 64, auto: true, music: true, musicVol: 0.6, sfxVol: 0.7, track: 0, fxScanlines: false, safeArea: true, reduceMotion: false },
  bank: { hints: 0, shuffles: 0, coffee: 0 },
  progress: emptyProgress(),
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
    v: 2,
    progress: normalizeProgress(d.progress, { stars: merged.stars, best: merged.best }),
  } as Save;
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

export function resetAll() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}
