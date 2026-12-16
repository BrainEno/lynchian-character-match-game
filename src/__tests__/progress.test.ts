import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../data/characters';
import { LEVELS } from '../levels';
import { normalizeSave, defaultSave } from '../storage';
import {
  applyResult,
  collectionByUniverse,
  collectionSummary,
  currentStreak,
  emptyProgress,
  levelSummary,
  markDaily,
  normalizeProgress,
  type ResultInput,
} from '../progress';

const win = (over: Partial<ResultInput> = {}): ResultInput => ({
  levelId: 1,
  won: true,
  stars: 3,
  score: 4200,
  maxCombo: 5,
  timeLeft: 9,
  date: '2026-12-09',
  ...over,
});

describe('逐关记录', () => {
  it('通关后累计次数并记录最佳成绩', () => {
    const p = applyResult(emptyProgress(), win());
    expect(p.levels[1]).toMatchObject({ attempts: 1, clears: 1, bestStars: 3, bestScore: 4200, bestCombo: 5, bestTimeLeft: 9 });
  });

  it('不修改原对象（纯函数）', () => {
    const base = emptyProgress();
    const snapshot = JSON.stringify(base);
    applyResult(base, win());
    expect(JSON.stringify(base)).toBe(snapshot);
  });

  it('失败局计入开局次数与连击，但不改变星级、分数与剩余时间', () => {
    let p = applyResult(emptyProgress(), win({ stars: 2, score: 3000, timeLeft: 4 }));
    p = applyResult(p, { ...win({ won: false, stars: 0, score: 0, timeLeft: 0, maxCombo: 7 }) });
    expect(p.levels[1]).toMatchObject({ attempts: 2, clears: 1, bestStars: 2, bestScore: 3000, bestTimeLeft: 4, bestCombo: 7 });
  });

  it('星级被限制在 0–3 之间', () => {
    expect(applyResult(emptyProgress(), win({ stars: 9 })).levels[1].bestStars).toBe(3);
    expect(applyResult(emptyProgress(), win({ stars: -2 })).levels[1].bestStars).toBe(0);
  });

  it('同一关的最佳成绩只升不降', () => {
    let p = applyResult(emptyProgress(), win({ score: 5000, stars: 3 }));
    p = applyResult(p, win({ score: 1000, stars: 1, timeLeft: 1 }));
    expect(p.levels[1]).toMatchObject({ bestScore: 5000, bestStars: 3, bestTimeLeft: 9, clears: 2 });
  });
});

describe('每日挑战的连续天数', () => {
  it('相邻两天通关，连续天数递增', () => {
    let p = applyResult(emptyProgress(), win({ daily: true, date: '2026-12-09' }));
    p = applyResult(p, win({ daily: true, date: '2026-12-10' }));
    expect(p.daily).toMatchObject({ streak: 2, longest: 2, last: '2026-12-10' });
    expect(p.daily.cleared).toEqual(['2026-12-09', '2026-12-10']);
  });

  it('中断一天后从 1 重新计数，历史最长保留', () => {
    let d = markDaily(markDaily(markDaily({ streak: 0, longest: 0, last: null, cleared: [] }, '2026-12-09'), '2026-12-10'), '2026-12-11');
    expect(d.streak).toBe(3);
    d = markDaily(d, '2026-12-14');
    expect(d).toMatchObject({ streak: 1, longest: 3, last: '2026-12-14' });
  });

  it('跨年与闰年仍然算作连续', () => {
    let d = markDaily({ streak: 0, longest: 0, last: null, cleared: [] }, '2027-12-31');
    d = markDaily(d, '2028-01-01');
    expect(d.streak).toBe(2);
    d = markDaily(d, '2028-02-29');
    expect(d.streak).toBe(1);
    d = markDaily(d, '2028-03-01');
    expect(d.streak).toBe(2);
  });

  it('同一天重复通关不改变状态', () => {
    const once = markDaily({ streak: 0, longest: 0, last: null, cleared: [] }, '2026-12-09');
    expect(markDaily(once, '2026-12-09')).toBe(once);
  });

  it('较早日期只补入历史，不回拨连续记录', () => {
    const d = markDaily(markDaily({ streak: 0, longest: 0, last: null, cleared: [] }, '2026-12-09'), '2026-12-10');
    const backfill = markDaily(d, '2026-12-01');
    expect(backfill).toMatchObject({ streak: 2, longest: 2, last: '2026-12-10' });
    expect(backfill.cleared).toContain('2026-12-01');
    expect(markDaily(backfill, '2026-12-01')).toBe(backfill);
  });

  it('非法日期被忽略', () => {
    const d = { streak: 0, longest: 0, last: null, cleared: [] };
    expect(markDaily(d, 'yesterday')).toBe(d);
  });

  it('失败的每日挑战不计入连续天数，普通关卡也不计入', () => {
    const p = applyResult(emptyProgress(), win({ daily: true, won: false }));
    expect(p.daily.streak).toBe(0);
    expect(applyResult(emptyProgress(), win({ daily: false })).daily.last).toBeNull();
  });

  it('currentStreak：今天或昨天完成才算有效', () => {
    const d = { streak: 2, longest: 2, last: '2026-12-10', cleared: [] };
    expect(currentStreak(d, '2026-12-10')).toBe(2);
    expect(currentStreak(d, '2026-12-11')).toBe(2);
    expect(currentStreak(d, '2026-12-12')).toBe(0);
    expect(currentStreak({ ...d, last: null }, '2026-12-10')).toBe(0);
  });
});

describe('收藏统计', () => {
  const [a, b] = CHARACTERS;

  it('按宇宙统计收录进度，忽略数量为 0 的记录', () => {
    const stats = collectionByUniverse({ [a.id]: 2, [b.id]: 0 });
    expect(stats.reduce((n, s) => n + s.have, 0)).toBe(1);
    expect(stats.find((s) => s.id === a.u)!.have).toBe(1);
    expect(stats.reduce((n, s) => n + s.total, 0)).toBe(CHARACTERS.length);
  });

  it('汇总时不把存档里残留的旧角色 id 计入进度', () => {
    const s = collectionSummary({ [a.id]: 1, ghost_character: 3 });
    expect(s.have).toBe(1);
    expect(s.total).toBe(CHARACTERS.length);
    expect(s.unknownIds).toBe(1);
    expect(s.complete).toBe(false);
  });

  it('全部收录后 complete 为 true', () => {
    const all = Object.fromEntries(CHARACTERS.map((ch) => [ch.id, 1]));
    const s = collectionSummary(all);
    expect(s).toMatchObject({ have: CHARACTERS.length, percent: 100, complete: true });
  });
});

describe('关卡汇总', () => {
  it('统计通关关数、三星关数与星级合计', () => {
    let p = applyResult(emptyProgress(), win({ levelId: 1, stars: 3 }));
    p = applyResult(p, win({ levelId: 2, stars: 1 }));
    p = applyResult(p, win({ levelId: 3, won: false, stars: 0 }));
    const s = levelSummary(p);
    expect(s).toMatchObject({ cleared: 2, threeStar: 1, clears: 2, attempts: 3, starTotal: 4, starMax: LEVELS.length * 3 });
  });
});

describe('存档校验与迁移', () => {
  it('非法的进度数据退回空进度', () => {
    expect(normalizeProgress(null)).toEqual(emptyProgress());
    expect(normalizeProgress('garbage')).toEqual(emptyProgress());
    expect(normalizeProgress({ levels: 5, daily: 'x' })).toEqual(emptyProgress());
  });

  it('逐个字段校验：负数、NaN、超出范围的值被修正', () => {
    const p = normalizeProgress({
      levels: {
        1: { attempts: -4, clears: NaN, bestStars: 9, bestScore: 1200.7, bestCombo: 3, bestTimeLeft: -1 },
        'abc': { attempts: 1 },
        0: { attempts: 1 },
      },
      daily: { streak: 3, longest: 2, last: '2026-02-30', cleared: ['2026-12-09', 'bad', '2026-12-10'] },
    });
    expect(Object.keys(p.levels)).toEqual(['1']);
    expect(p.levels[1]).toEqual({ attempts: 0, clears: 0, bestStars: 3, bestScore: 1200, bestCombo: 3, bestTimeLeft: 0 });
    expect(p.daily).toEqual({ streak: 3, longest: 2, last: null, cleared: ['2026-12-09', '2026-12-10'], quizCleared: [], memoryCleared: [], dossierCleared: [] });
  });

  it('v1 存档的星级与最高分补出近似记录；已有记录优先', () => {
    const existing = { levels: { 2: { attempts: 5, clears: 2, bestStars: 2, bestScore: 900, bestCombo: 4, bestTimeLeft: 3 } }, daily: undefined };
    const p = normalizeProgress(existing, {
      stars: { '1': 3, '2': 1 },
      best: { '1': 5000, '2': 1200 },
    });
    expect(p.levels[1]).toEqual({ attempts: 1, clears: 1, bestStars: 3, bestScore: 5000, bestCombo: 0, bestTimeLeft: 0 });
    expect(p.levels[2].bestScore).toBe(900);
    expect(p.levels[2].attempts).toBe(5);
  });

  it('normalizeSave：v1 存档迁移到当前版本，保留收藏、星级、设置与道具结转', () => {
    const v1 = {
      v: 1,
      unlocked: 6,
      stars: { 1: 3, 2: 2 },
      best: { 1: 4800 },
      seen: { [CHARACTERS[0].id]: 3 },
      plays: 12,
      settings: { cardSize: 72 },
      bank: { hints: 1 },
    };
    const s = normalizeSave(v1);
    expect(s.v).toBe(3);
    expect(s.unlocked).toBe(6);
    expect(s.seen).toEqual(v1.seen);
    expect(s.plays).toBe(12);
    expect(s.settings.cardSize).toBe(72);
    expect(s.settings.music).toBe(true); // 缺失字段使用默认值
    expect(s.bank).toEqual({ hints: 1, shuffles: 0, coffee: 0 });
    expect(s.progress.levels[1]).toMatchObject({ bestStars: 3, bestScore: 4800 });
    expect(s.progress.levels[2]).toMatchObject({ bestStars: 2, bestScore: 0 });
  });

  it('normalizeSave：非法输入得到默认存档，且再次迁移结果稳定', () => {
    expect(normalizeSave(null).v).toBe(3);
    expect(normalizeSave(42).progress).toEqual(emptyProgress());
    const once = normalizeSave({ v: 1, stars: { 1: 1 } });
    expect(normalizeSave(JSON.parse(JSON.stringify(once)))).toEqual(once);
    expect(defaultSave().progress).toEqual(emptyProgress());
  });
});
