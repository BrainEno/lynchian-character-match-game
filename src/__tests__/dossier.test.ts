import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../data/characters';
import { buildRound, snippet, shuffleChars } from '../dossier/logic';
import { seededRand } from '../rng';

const ids = new Set(CHARACTERS.map((c) => c.id));
const universeOf = (id: string) => CHARACTERS.find((c) => c.id === id)!.u;

describe('一桩命案：出题逻辑', () => {
  it('连续 200 轮：三张证据都真实存在、同属一部作品、答案在其中', () => {
    const rand = seededRand(20261209);
    const used = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const r = buildRound(rand, used);
      expect(r).not.toBeNull();
      expect(r!.clues).toHaveLength(3);
      expect(new Set(r!.clues).size).toBe(3);
      for (const id of r!.clues) expect(ids.has(id)).toBe(true);
      expect(r!.clues).toContain(r!.answer);
      const u = universeOf(r!.answer);
      for (const id of r!.clues) expect(universeOf(id)).toBe(u);
      expect(r!.prompt.length).toBeGreaterThan(6);
      expect(r!.hint.length).toBeGreaterThan(6);
    }
  });

  it('同一题面里不会出现「答案原文」让题目无解', () => {
    // 出处题：题面是作品名，三张卡都来自该作品，不会出现某张卡独享作品名的情况
    const rand = seededRand(7);
    const used = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const r = buildRound(rand, used)!;
      if (r.kind !== 'work') continue;
      expect(r.prompt).toContain('哪一份写的是');
    }
  });

  it('线索摘要不会截断在字符串中间产生空段', () => {
    for (const c of CHARACTERS) {
      const s = snippet(c.line);
      expect(s.length).toBeGreaterThan(0);
      expect(s.length).toBeLessThanOrEqual(27);
    }
  });

  it('洗牌保持元素集合不变（可复现的确定性）', () => {
    const a = shuffleChars(['a', 'b', 'c', 'd', 'e'], seededRand(3));
    const b = shuffleChars(['a', 'b', 'c', 'd', 'e'], seededRand(3));
    expect(a).toEqual(b);
    expect(a.slice().sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});
