import { expect } from 'vitest';
import { applyGravity, countTiles, findPath, reveal, type Grid, type Pt } from '../game';
import type { Gravity } from '../levels';

/** 回放一条消除序列（按牌 id），逐步检查：两张牌存在、同类型、可连通、未被红幕遮挡 */
export function replay(start: Grid, gravity: Gravity, order: [number, number][]) {
  let g = start;
  for (const [ida, idb] of order) {
    const find = (id: number): Pt | null => {
      for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c]?.id === id) return [r, c];
      return null;
    };
    const pa = find(ida);
    const pb = find(idb);
    expect(pa && pb).toBeTruthy();
    const A = g[pa![0]][pa![1]]!;
    const B = g[pb![0]][pb![1]]!;
    expect(A.t).toBe(B.t);
    expect(A.veil || B.veil).toBe(false);
    expect(findPath(g, pa!, pb!)).not.toBeNull();
    const h = g.map((r) => r.slice());
    h[pa![0]][pa![1]] = null;
    h[pb![0]][pb![1]] = null;
    g = reveal(applyGravity(h, gravity));
  }
  expect(countTiles(g)).toBe(0);
}
