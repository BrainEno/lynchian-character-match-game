import { describe, expect, it } from 'vitest';
import { dailyMemoryPlan, dailyPlan, dailyQuizPlan, dailyDossierSeed } from '../daily';
import { LEVELS } from '../levels';
import { makeQuestions } from '../Quiz';
import { seededRand } from '../rng';
import { buildRound } from '../dossier/logic';

const validMemorySizes = new Set(['4x3', '4x4', '4x5', '4x6', '6x4', '6x5']);
const day = (offset: number) => {
  const d = new Date(Date.UTC(2025, 0, 1 + offset));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
};

describe('四种每日小游戏的日期种子契约', () => {
  it('连续 366 天的四套种子都可复现，且玩法之间不共用种子命名空间', () => {
    for (let offset = 0; offset < 366; offset++) {
      const key = day(offset);
      const link = dailyPlan(key);
      const quiz = dailyQuizPlan(key);
      const memory = dailyMemoryPlan(key);
      const dossier = dailyDossierSeed(key);
      expect(dailyPlan(key)).toEqual(link);
      expect(dailyQuizPlan(key)).toEqual(quiz);
      expect(dailyMemoryPlan(key)).toEqual(memory);
      expect(dailyDossierSeed(key)).toBe(dossier);
      expect(new Set([link.seed, quiz.seed, memory.seed, dossier]).size).toBe(4);
    }
  });

  it('每日连连看仍然只从前 40 关抽取，历史日期列表稳定', () => {
    const allowed = new Set(LEVELS.slice(0, 40).map((level) => level.id));
    const ids = new Set<number>();
    for (let offset = 0; offset < 730; offset++) {
      const plan = dailyPlan(day(offset));
      expect(allowed.has(plan.levelId)).toBe(true);
      ids.add(plan.levelId);
    }
    expect(ids.size).toBeGreaterThanOrEqual(30);
  });

  it('每日翻牌尺寸只能取移动端可完成的六种规格，牌数必为偶数', () => {
    const sizes = new Set<string>();
    for (let offset = 0; offset < 366; offset++) {
      const key = day(offset);
      const plan = dailyMemoryPlan(key);
      expect(validMemorySizes.has(plan.sizeId)).toBe(true);
      expect(dailyMemoryPlan(key)).toEqual(plan);
      sizes.add(plan.sizeId);
      const [cols, rows] = plan.sizeId.split('x').map(Number);
      expect(cols * rows % 2).toBe(0);
      expect(cols * rows).toBeGreaterThanOrEqual(12);
      expect(cols * rows).toBeLessThanOrEqual(30);
    }
    expect(sizes.size).toBe(6);
  });

  it('每日指认五题同种子精确复现，不会因角色表排序漂移', () => {
    for (let offset = 0; offset < 60; offset++) {
      const key = day(offset);
      const seed = dailyQuizPlan(key).seed;
      const first = makeQuestions(5, seededRand(seed), 'classic');
      const second = makeQuestions(5, seededRand(dailyQuizPlan(key).seed), 'classic');
      expect(first).toEqual(second);
      expect(first).toHaveLength(5);
      expect(first.every((question) => question.options.includes(question.answer))).toBe(true);
    }
  });

  it('每日案卷的首轮证据同日相同、日期变化后稳定换组', () => {
    const snapshots: string[] = [];
    for (let offset = 0; offset < 50; offset++) {
      const seed = dailyDossierSeed(day(offset));
      const a = buildRound(seededRand(seed), new Set());
      const b = buildRound(seededRand(dailyDossierSeed(day(offset))), new Set());
      expect(a).toEqual(b);
      expect(a).not.toBeNull();
      expect(a!.clues).toHaveLength(3);
      expect(new Set(a!.clues).size).toBe(3);
      expect(a!.clues).toContain(a!.answer);
      snapshots.push(JSON.stringify([a!.kind, a!.clues, a!.answer, a!.hint]));
    }
    expect(new Set(snapshots).size).toBeGreaterThan(35);
  });
});
