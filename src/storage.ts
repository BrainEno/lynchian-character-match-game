import type { Bank, Run } from './game';

export interface Settings {
  cardSize: number;
  auto: boolean;
  music: boolean;
  musicVol: number;
  sfxVol: number;
  track: number;
}

export interface Save {
  v: 1;
  unlocked: number;
  stars: Record<number, number>;
  best: Record<number, number>;
  seen: Record<string, number>;
  plays: number;
  settings: Settings;
  /** 道具结转库：通关后剩余的道具，下一关开局带入 */
  bank: Bank;
}

const SAVE_KEY = 'lynchlink.save.v1';
const RUN_KEY = 'lynchlink.run.v1';

export const defaultSave = (): Save => ({
  v: 1,
  unlocked: 1,
  stars: {},
  best: {},
  seen: {},
  plays: 0,
  settings: { cardSize: 64, auto: true, music: true, musicVol: 0.6, sfxVol: 0.7, track: 0 },
  bank: { hints: 0, shuffles: 0, coffee: 0 },
});

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const d = JSON.parse(raw) as Partial<Save>;
    const base = defaultSave();
    return { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, bank: { ...base.bank, ...(d.bank || {}) } } as Save;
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
