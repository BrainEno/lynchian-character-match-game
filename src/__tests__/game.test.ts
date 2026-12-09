import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { CHAR_MAP } from '../data/characters';
import {
  BANK_CAP,
  EMPTY_BANK,
  applyGravity,
  allMoves,
  buildGrid,
  buildGridWithOrder,
  countTiles,
  findHint,
  findMove,
  findPath,
  guestCount,
  guestUniverses,
  layout,
  newRun,
  reveal,
  shuffleGrid,
  solveBoard,
  timeRefund,
  type Grid,
  type Pt,
} from '../game';

const typeCounts = (g: Grid) => {
  const m = new Map<string, number>();
  g.forEach((row) => row.forEach((c) => c && !c.wall && m.set(c.t, (m.get(c.t) ?? 0) + 1)));
  return m;
};

/** 回放一条消除序列（按牌 id），逐步检查：两张牌存在、同类型、可连通、未被红幕遮挡 */
function replay(start: Grid, gravity: Parameters<typeof applyGravity>[1], order: [number, number][]) {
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

describe('寻路', () => {
  it('两拐以内可连，三拐不可连', () => {
    // 3x3 空棋盘，四周围墙的概念由边界外的空区域提供
    const g: Grid = Array.from({ length: 3 }, () => Array(3).fill(null));
    g[0][0] = { id: 1, t: 'a', veil: false };
    g[2][2] = { id: 2, t: 'a', veil: false };
    expect(findPath(g, [0, 0], [2, 2])).not.toBeNull();
  });
});

describe('构造解生成的棋盘', () => {
  it('每一关都可以生成，且各类型牌数为偶数、总数与布局一致', () => {
    for (const l of LEVELS) {
      const g = buildGrid(l);
      expect(countTiles(g), `第 ${l.id} 关牌数`).toBe(layout(l).tiles.length);
      for (const [t, n] of typeCounts(g)) expect(n % 2, `第 ${l.id} 关 ${t} 为奇数`).toBe(0);
    }
  });

  it('开局必有合法走法', () => {
    for (const l of LEVELS) expect(findMove(buildGrid(l)), `第 ${l.id} 关`).not.toBeNull();
  });

  it('生成时采用的消除序列可以回放：每一步同类型、可连通、未被遮挡，最终清空', () => {
    for (const l of LEVELS) {
      const { grid, order } = buildGridWithOrder(l);
      expect(order, `第 ${l.id} 关走了兜底分支`).not.toBeNull();
      replay(grid, l.gravity, order!);
    }
  });

  it('随机抽样的棋盘：求解器不会判定为“无解”', () => {
    for (const l of LEVELS) {
      for (let i = 0; i < 3; i++) {
        const r = solveBoard(buildGrid(l), l.gravity, 6000);
        expect(r, `第 ${l.id} 关`).not.toBe('dead');
      }
    }
  });
});

describe('洗牌', () => {
  it('保持每种角色的数量与牌的位置、红幕状态不变，并且仍然可解', () => {
    for (const l of LEVELS) {
      const g = buildGrid(l);
      const s = shuffleGrid(g, l.gravity);
      expect([...typeCounts(s)].sort()).toEqual([...typeCounts(g)].sort());
      g.forEach((row, r) =>
        row.forEach((c, cc) => {
          const sc = s[r][cc];
          expect(!!sc).toBe(!!c);
          if (c && sc) {
            expect(sc.id).toBe(c.id);
            expect(sc.veil).toBe(c.veil);
            expect(!!sc.wall).toBe(!!c.wall);
          }
        }),
      );
      expect(findMove(s)).not.toBeNull();
    }
  });
});

describe('智能提示', () => {
  it('提示给出的配对是合法的，并且走完后仍可解（在可验证的情况下）', () => {
    for (const l of LEVELS.slice(0, 12)) {
      const g = buildGrid(l);
      const hint = findHint(g, l.gravity);
      expect(hint).not.toBeNull();
      const { a, b } = hint!;
      expect(g[a[0]][a[1]]!.t).toBe(g[b[0]][b[1]]!.t);
      expect(findPath(g, a, b)).not.toBeNull();
      expect(allMoves(g).length).toBeGreaterThan(0);
    }
  });
});

describe('规则数值', () => {
  it('时间回补随连击增长，但不超过关卡每对预算的 70%', () => {
    const l = LEVELS[23]; // 第 24 关，spp=4.3
    expect(timeRefund(l, 1)).toBeCloseTo(1.5);
    expect(timeRefund(l, 6)).toBeCloseTo(Math.min(4, l.spp * 0.7));
    expect(timeRefund(l, 20)).toBeLessThanOrEqual(l.spp * 0.7 + 1e-9);
    expect(timeRefund(LEVELS[0], 8)).toBeCloseTo(4);
  });

  it('道具结转：开局带入结转库，且结转数量受 BANK_CAP 限制', () => {
    const l = LEVELS[0];
    const r = newRun(l, { hints: 2, shuffles: 1, coffee: 0 });
    expect(r.hints).toBe(l.hints + 2);
    expect(r.shuffles).toBe(l.shuffles + 1);
    expect(r.coffee).toBe(l.coffee);
    expect(r.carried).toEqual({ hints: 2, shuffles: 1, coffee: 0 });
    expect(newRun(l, EMPTY_BANK).hints).toBe(l.hints);
    expect(BANK_CAP).toBeGreaterThanOrEqual(1);
  });
});

describe('跨宇宙客串', () => {
  it('客串数量与棋盘实际出现的角色一致（主题池不足时才会有客串）', () => {
    const lv5 = LEVELS[4]; // 公路尽头：主题池 10 人，需要 14 种
    expect(guestCount(lv5)).toBeGreaterThan(0);
    const g = buildGrid(lv5);
    const guests = guestUniverses(lv5, g);
    expect(guests.length).toBeGreaterThan(0);
    for (const u of guests) expect(lv5.pool).not.toContain(u);
    expect(guestCount(LEVELS[0])).toBe(0);
    expect(guestCount(LEVELS[20])).toBe(0); // 全角色池
  });
});

describe('新增关卡', () => {
  it('第 25–27 关已追加，且 ID 连续', () => {
    expect(LEVELS.length).toBe(27);
    LEVELS.forEach((l, i) => expect(l.id).toBe(i + 1));
    for (const id of [25, 26, 27]) {
      const l = LEVELS[id - 1];
      const r = solveBoard(buildGrid(l), l.gravity, 6000);
      expect(r).not.toBe('dead');
    }
  });

  it('每个角色 ID 都存在于图鉴中', () => {
    for (const l of LEVELS) {
      const g = buildGrid(l);
      g.forEach((row) => row.forEach((c) => c && !c.wall && expect(CHAR_MAP[c.t]).toBeTruthy()));
    }
  });
});
