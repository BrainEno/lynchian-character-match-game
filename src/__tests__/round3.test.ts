import { describe, expect, it } from 'vitest';
import {
  applyDossierResult,
  applyMemoryResult,
  dailyDossierDoneOn,
  emptyDaily,
  emptyProgress,
  markDailyDossier,
  normalizeProgress,
} from '../progress';
import { defaultSave, normalizeSave } from '../storage';
import { dailyDossierSeed, dailyMemoryPlan } from '../daily';
import { LEVELS } from '../levels';

describe('一桩命案的进度', () => {
  it('累计最高分、最长连击与破案次数', () => {
    let p = applyDossierResult(emptyProgress(), { won: true, score: 500, streak: 4, rounds: 8, correct: 7 });
    p = applyDossierResult(p, { won: false, score: 900, streak: 6, rounds: 3, correct: 2 });
    expect(p.dossier).toEqual({ bestScore: 900, bestStreak: 6, wins: 1, rounds: 11, correct: 9 });
  });

  it('纯函数：不修改原进度', () => {
    const base = emptyProgress();
    const snapshot = JSON.stringify(base);
    applyDossierResult(base, { won: true, score: 10, streak: 1, rounds: 1, correct: 1 });
    expect(JSON.stringify(base)).toBe(snapshot);
  });

  it('负数与小数会被修正；非法数据退回空状态', () => {
    const p = normalizeProgress({ dossier: { bestScore: -5, bestStreak: 2.9, wins: NaN, rounds: 3.4, correct: 'x' } });
    expect(p.dossier).toEqual({ bestScore: 0, bestStreak: 2, wins: 0, rounds: 3, correct: 0 });
    expect(normalizeProgress({ dossier: 'bad' }).dossier).toEqual(emptyProgress().dossier);
  });

  it('每日案卷按日期记账，同一天重复完成不重复记', () => {
    let d = markDailyDossier(emptyDaily(), '2026-12-09');
    d = markDailyDossier(d, '2026-12-09');
    d = markDailyDossier(d, '2026-12-10');
    expect(d.dossierCleared).toEqual(['2026-12-09', '2026-12-10']);
    expect(dailyDossierDoneOn(d, '2026-12-10')).toBe(true);
    expect(dailyDossierDoneOn(d, '2026-12-11')).toBe(false);
    expect(markDailyDossier(d, 'not-a-date')).toBe(d);
  });

  it('每日案卷的日期种子稳定且与其它每日不同', () => {
    expect(dailyDossierSeed('2026-12-09')).toBe(dailyDossierSeed('2026-12-09'));
    expect(dailyDossierSeed('2026-12-09')).not.toBe(dailyDossierSeed('2026-12-10'));
  });
});

describe('翻牌的扩展牌桌', () => {
  it('旧存档里只有 4 列记录时，新牌桌仍可记录成绩', () => {
    const p = applyMemoryResult(emptyProgress(), { size: '6x6', won: true, moves: 40, seconds: 120, stars: 2 });
    expect(p.memory.best['6x6']).toEqual({ moves: 40, seconds: 120, stars: 2 });
  });

  it('每日翻牌不会抽到 6×6 深渊牌桌', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const key = `2026-12-${String((i % 28) + 1).padStart(2, '0')}`;
      ids.add(dailyMemoryPlan(key).sizeId);
    }
    expect(ids.has('6x6')).toBe(false);
    expect(ids.size).toBeGreaterThan(2);
  });
});

describe('关卡与存档', () => {
  it('新增的 31–60 关只做追加：ID 连续且没有被重排', () => {
    expect(LEVELS.length).toBe(60);
    expect(LEVELS[30].id).toBe(31);
    expect(LEVELS[39].id).toBe(40);
    expect(LEVELS[49].id).toBe(50);
    expect(LEVELS[59].id).toBe(60);
  });

  it('v1 老存档没有 dossier 字段也能正常迁移', () => {
    const s = normalizeSave({ v: 1, unlocked: 3, stars: { 1: 2 } });
    expect(s.v).toBe(3);
    expect(s.progress.dossier).toEqual(defaultSave().progress.dossier);
  });

  it('设置项默认值：扫描线关闭、安全区开启、降低动效关闭', () => {
    const st = defaultSave().settings;
    expect(st.fxScanlines).toBe(false);
    expect(st.safeArea).toBe(true);
    expect(st.reduceMotion).toBe(false);
  });

  it('老存档里的设置与新的画面开关合并，不会互相覆盖', () => {
    const s = normalizeSave({ settings: { cardSize: 80, music: false, fxScanlines: true } });
    expect(s.settings.cardSize).toBe(80);
    expect(s.settings.music).toBe(false);
    expect(s.settings.fxScanlines).toBe(true);
    expect(s.settings.safeArea).toBe(true);
  });
});
