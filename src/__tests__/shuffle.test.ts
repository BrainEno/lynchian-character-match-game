import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import {
  buildGrid,
  buildGridWithOrder,
  countTiles,
  findMove,
  shuffleCertified,
  shuffleGrid,
  solveBoard,
  verdictOf,
  type Grid,
} from '../game';
import { boardFingerprint } from '../daily';
import { seededRand } from '../rng';
import { replay } from './helpers';

/** 每个位置是否是牌 / 立柱 / 红幕，忽略具体角色类型 */
const layoutMask = (g: Grid) =>
  g.map((row) => row.map((c) => (c ? (c.wall ? '#' : c.veil ? '?' : 'o') : '.')).join('')).join('/');

const typeCounts = (g: Grid) => {
  const m = new Map<string, number>();
  g.forEach((row) => row.forEach((c) => c && !c.wall && m.set(c.t, (m.get(c.t) ?? 0) + 1)));
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
};

describe('洗牌带证明', () => {
  it('27 关每关洗两次，结果都附带可回放的消除序列', () => {
    for (const l of LEVELS) {
      for (let i = 0; i < 2; i++) {
        const s = shuffleCertified(buildGrid(l), l.gravity, seededRand(l.id * 31 + i));
        expect(s.verdict, `第 ${l.id} 关`).toBe('solvable');
        expect(s.order, `第 ${l.id} 关`).not.toBeNull();
        replay(s.grid, l.gravity, s.order!);
      }
    }
  });

  it('洗牌不改变位置、红幕与立柱，也不改变每种角色的数量', () => {
    for (const l of LEVELS) {
      const g = buildGrid(l);
      const s = shuffleCertified(g, l.gravity, seededRand(l.id + 5));
      expect(layoutMask(s.grid), `第 ${l.id} 关`).toBe(layoutMask(g));
      expect(typeCounts(s.grid), `第 ${l.id} 关`).toEqual(typeCounts(g));
      expect(countTiles(s.grid)).toBe(countTiles(g));
    }
  });

  it('同一种子的洗牌结果相同，不同种子通常不同', () => {
    const l = LEVELS[10];
    const g = buildGrid(l);
    const a = boardFingerprint(shuffleGrid(g, l.gravity, seededRand(7)));
    expect(boardFingerprint(shuffleGrid(g, l.gravity, seededRand(7)))).toBe(a);
    const others = new Set([1, 2, 3, 4].map((s) => boardFingerprint(shuffleGrid(g, l.gravity, seededRand(s)))));
    expect(others.size).toBeGreaterThan(1);
  });

  it('可复现的建盘：同一种子生成同一张棋盘，并带有证明', () => {
    for (const l of LEVELS) {
      const a = buildGridWithOrder(l, seededRand(l.id * 97));
      const b = buildGridWithOrder(l, seededRand(l.id * 97));
      expect(boardFingerprint(a.grid), `第 ${l.id} 关`).toBe(boardFingerprint(b.grid));
      expect(a.verdict).toBe('solvable');
    }
  });

  it('求解器对洗牌结果不会给出“无解”（不误判死局）', () => {
    for (const l of LEVELS) {
      const s = shuffleCertified(buildGrid(l), l.gravity, seededRand(l.id + 900));
      expect(solveBoard(s.grid, l.gravity, 3000), `第 ${l.id} 关`).not.toBe('dead');
      expect(verdictOf(solveBoard(s.grid, l.gravity, 3000)), `第 ${l.id} 关`).not.toBe('unwinnable');
    }
  });

  it('洗牌后的棋盘至少有一步可走', () => {
    for (const l of LEVELS) {
      expect(findMove(shuffleGrid(buildGrid(l), l.gravity, seededRand(l.id))), `第 ${l.id} 关`).not.toBeNull();
    }
  });

  it('verdictOf 把求解结果映射为三态结论', () => {
    expect(verdictOf('win')).toBe('solvable');
    expect(verdictOf('dead')).toBe('unwinnable');
    expect(verdictOf('unknown')).toBe('unknown');
  });
});
