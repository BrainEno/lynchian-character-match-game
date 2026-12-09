import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { buildGridWithOrder, exposedCount, solveBoard, type Grid } from '../game';
import { seededRand } from '../rng';

const blank = (R: number, C: number): Grid =>
  Array.from({ length: R }, () => Array(C).fill(null));
const tile = (id: number, veil = false) => ({ id, t: 'x', veil });

describe('暴露牌计数', () => {
  it('只有一张牌时，它一定暴露在外', () => {
    const g = blank(3, 3);
    g[1][1] = tile(1);
    expect(exposedCount(g)).toBe(1);
  });

  it('被四周的牌完全包围的牌不算暴露，边界上的牌算暴露', () => {
    const g = blank(3, 3);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g[r][c] = tile(r * 3 + c + 1);
    // 只有中心一张不在边界上，且四周都有牌
    expect(exposedCount(g)).toBe(8);
  });

  it('红幕中的牌（隐藏）与立柱不计入', () => {
    const g = blank(1, 3);
    g[0][0] = tile(1, true);
    g[0][1] = { id: 2, t: '#', veil: false, wall: true };
    g[0][2] = tile(3);
    expect(exposedCount(g)).toBe(1);
  });
});

describe('求解器（走子排序后）', () => {
  it('固定种子的开局盘面：不会误判为无解，并且大多数可以在提示预算内证明可解', () => {
    let win = 0;
    let unknown = 0;
    let dead = 0;
    for (const L of LEVELS) {
      for (let i = 0; i < 2; i++) {
        const { grid } = buildGridWithOrder(L, seededRand(L.id * 1000 + i));
        const v = solveBoard(grid, L.gravity, 1500);
        if (v === 'win') win++;
        else if (v === 'unknown') unknown++;
        else dead++;
      }
    }
    expect(dead).toBe(0);
    // 当前实现约 96% 可在 1500 节点内证明可解；保留一定余量，防止退化
    expect(win / (win + unknown + dead)).toBeGreaterThanOrEqual(0.9);
  });

  it('一条明确的单步盘面：直接判定为可解', () => {
    const g = blank(1, 2);
    g[0][0] = tile(1);
    g[0][1] = tile(2);
    expect(solveBoard(g, 'none', 10)).toBe('win');
  });
});
