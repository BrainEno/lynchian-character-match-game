import { CHARACTERS, CHAR_MAP, type UniverseId } from './data/characters';
import type { Gravity, Level, Shape } from './levels';
import { shuffleWith, type Rand } from './rng';

export interface Tile {
  id: number;
  t: string;
  veil: boolean;
  wall?: boolean;
}
export type Cell = Tile | null;
export type Grid = Cell[][];
export type Pt = [number, number];

/* ------------------------------ 规则常量 ------------------------------ */
/** 连击上限：计分倍率、结算显示统一使用此值 */
export const COMBO_CAP = 8;
/** 每次错误连接扣除的秒数 */
export const MISTAKE_PENALTY = 1;
/** 每件道具最多结转到下一关的数量 */
export const BANK_CAP = 2;
/** 构造解时的重试次数、节点预算，以及每个节点采样的候选配对数 */
const CONSTRUCT_ATTEMPTS = 8;
const CONSTRUCT_BUDGET = 2500;
const CONSTRUCT_BRANCH = 10;
/** 提示使用的求解器预算（需要快速响应） */
const HINT_BUDGET = 1500;
const HINT_CANDIDATES = 4;
const HINT_SAMPLE = 16;

let uid = 1;
export const nextId = () => uid++;
export const syncIds = (g: Grid) => {
  g.forEach((r) => r.forEach((c) => c && c.id >= uid && (uid = c.id + 1)));
};

export function shuffleArr<T>(a: T[], rand: Rand = Math.random): T[] {
  return shuffleWith(a, rand);
}

/* ------------------------------ 形状与布局 ------------------------------ */
function inShape(shape: Shape, r: number, c: number, R: number, C: number): boolean {
  const cy = (R - 1) / 2;
  const cx = (C - 1) / 2;
  const r3 = Math.floor(R / 3);
  const c3 = Math.floor(C / 3);
  switch (shape) {
    case 'rect':
      return true;
    case 'diamond':
      return Math.abs(c - cx) / (C / 2) + Math.abs(r - cy) / (R / 2) <= 1.0;
    case 'ring':
      return !(r >= r3 && r < R - r3 && c >= c3 && c < C - c3);
    case 'cross':
      return (r >= r3 && r < R - r3) || (c >= c3 && c < C - c3);
    case 'hourglass': {
      const t = Math.abs(r - cy) / (R / 2);
      return Math.abs(c - cx) <= (C / 2) * (0.3 + 0.7 * t) + 0.2;
    }
    case 'holes':
      return !(r % 3 === 1 && c % 4 === 2);
    case 'twin':
      return Math.abs(c - cx) >= 1;
    case 'stairs':
      return c <= (r / (R - 1)) * (C - 1) * 0.9 + 2;
    case 'frame':
      return r < 2 || r >= R - 2 || c < 2 || c >= C - 2;
    case 'wings': {
      // 双翼：中央走廊向左右展开成一对翅膀
      const dx = Math.abs(c - cx) / (C / 2);
      const dy = Math.abs(r - cy) / (R / 2);
      return dy <= 0.28 + 0.72 * dx && dx + dy <= 1.22;
    }
    case 'pyramid': {
      // 金字塔：顶层最窄，每往下一行左右各宽一格
      const pad = Math.floor(((R - 1 - r) / (R - 1)) * ((C - 2) / 2));
      return c >= pad && c <= C - 1 - pad;
    }
    case 'arch': {
      // 拱门：上半满，下半只留两侧立柱与底部一条横梁
      const half = Math.floor(R / 2);
      if (r < half) return true;
      return c < 2 || c >= C - 2 || r === R - 1;
    }
    case 'spiral': {
      // 回旋：一圈实心、一圈空心，空心圈只留一条通往下一圈的窄道
      const ring = Math.min(r, c, R - 1 - r, C - 1 - c);
      if (ring % 2 === 0) return true;
      const midR = Math.floor((R - 1) / 2);
      const midC = Math.floor((C - 1) / 2);
      if (ring % 4 === 1) return r === R - 1 - ring && c === midC;
      return c === C - 1 - ring && r === midR;
    }
    case 'curtain': {
      // 幕帘：顶部整幅，底边在中间被束起、两侧垂落（舞台幕布的剪影，左右对称）
      const t = C > 1 ? c / (C - 1) : 0;
      const wave = (R - 1) * (0.74 + 0.18 * Math.cos(t * Math.PI * 2));
      return r <= wave;
    }
  }
}

export function layout(level: Level) {
  const { rows: R, cols: C } = level;
  const tiles: Pt[] = [];
  const walls: Pt[] = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (!inShape(level.shape, r, c, R, C)) continue;
      if (level.walls && r % 3 === 1 && c % 4 === 1 && r > 0 && r < R - 1 && c > 0 && c < C - 1) walls.push([r, c]);
      else tiles.push([r, c]);
    }
  }
  if (tiles.length % 2 === 1) tiles.pop();
  return { tiles, walls };
}

export const levelTime = (level: Level) => Math.round((layout(level).tiles.length / 2) * level.spp);

/**
 * 一次配对带来的时间回补（秒）。
 * 连击越高回补越多，但上限取决于关卡的每对时间预算，避免后段靠连击把时间“刷”回来。
 */
export function timeRefund(level: Level, combo: number): number {
  return Math.min(1 + Math.min(combo, 6) * 0.5, level.spp * 0.7);
}

/* ------------------------------ 寻路 ------------------------------ */
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function freeAt(g: Grid, R: number, C: number, r: number, c: number) {
  if (r <= 0 || c <= 0 || r >= R + 1 || c >= C + 1) return true;
  return g[r - 1][c - 1] === null;
}

/** 返回以「填充坐标」表示的拐点序列（含起点与终点），最多 2 个拐弯 */
export function findPath(g: Grid, a: Pt, b: Pt): Pt[] | null {
  const R = g.length;
  const C = g[0].length;
  const W = C + 2;
  const ar = a[0] + 1;
  const ac = a[1] + 1;
  const br = b[0] + 1;
  const bc = b[1] + 1;
  interface St {
    r: number;
    c: number;
    d: number;
    t: number;
    p: Pt[];
  }
  const best = new Map<number, number>();
  const q: St[] = [{ r: ar, c: ac, d: -1, t: 0, p: [[ar, ac]] }];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    for (let di = 0; di < 4; di++) {
      const turn = cur.d !== -1 && cur.d !== di;
      const nt = cur.t + (turn ? 1 : 0);
      if (nt > 2) continue;
      const nr = cur.r + DIRS[di][0];
      const nc = cur.c + DIRS[di][1];
      if (nr < 0 || nc < 0 || nr > R + 1 || nc > C + 1) continue;
      const np: Pt[] = turn ? [...cur.p, [cur.r, cur.c]] : cur.p;
      if (nr === br && nc === bc) return [...np, [br, bc]];
      if (!freeAt(g, R, C, nr, nc)) continue;
      const key = (nr * W + nc) * 4 + di;
      const prev = best.get(key);
      if (prev !== undefined && prev <= nt) continue;
      best.set(key, nt);
      q.push({ r: nr, c: nc, d: di, t: nt, p: np });
    }
  }
  return null;
}

/** 所有当前可以连通的配对（不含红幕中的牌） */
export function allMoves(g: Grid): [Pt, Pt][] {
  const groups = new Map<string, Pt[]>();
  g.forEach((row, r) =>
    row.forEach((c, cc) => {
      if (c && !c.wall && !c.veil) {
        const arr = groups.get(c.t);
        if (arr) arr.push([r, cc]);
        else groups.set(c.t, [[r, cc]]);
      }
    }),
  );
  const out: [Pt, Pt][] = [];
  for (const pts of groups.values()) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (findPath(g, pts[i], pts[j])) out.push([pts[i], pts[j]]);
      }
    }
  }
  return out;
}

export function findMove(g: Grid): { a: Pt; b: Pt; path: Pt[] } | null {
  const groups = new Map<string, Pt[]>();
  g.forEach((row, r) =>
    row.forEach((c, cc) => {
      if (c && !c.wall && !c.veil) {
        const arr = groups.get(c.t);
        if (arr) arr.push([r, cc]);
        else groups.set(c.t, [[r, cc]]);
      }
    }),
  );
  for (const pts of groups.values()) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const path = findPath(g, pts[i], pts[j]);
        if (path) return { a: pts[i], b: pts[j], path };
      }
    }
  }
  return null;
}

/* ------------------------------ 重力 ------------------------------ */
export function applyGravity(grid: Grid, mode: Gravity): Grid {
  if (mode === 'none') return grid;
  const R = grid.length;
  const C = grid[0].length;
  const g: Grid = grid.map((r) => r.slice());
  const horizontal = mode === 'left' || mode === 'right' || mode === 'centerH';
  const center = mode === 'centerH' || mode === 'centerV';
  const lines = horizontal ? R : C;
  const len = horizontal ? C : R;
  const mid = Math.floor(len / 2);
  for (let l = 0; l < lines; l++) {
    const get = (i: number): Cell => (horizontal ? g[l][i] : g[i][l]);
    const set = (i: number, v: Cell) => {
      if (horizontal) g[l][i] = v;
      else g[i][l] = v;
    };
    let s = 0;
    while (s < len) {
      if (get(s)?.wall) {
        s++;
        continue;
      }
      let e = s;
      while (e < len && !get(e)?.wall && !(center && e === mid && e > s)) e++;
      const items: Cell[] = [];
      for (let i = s; i < e; i++) {
        const v = get(i);
        if (v) items.push(v);
      }
      let toEnd: boolean;
      if (center) toEnd = s < mid;
      else toEnd = mode === 'down' || mode === 'right';
      const n = items.length;
      for (let i = s; i < e; i++) set(i, null);
      for (let k = 0; k < n; k++) set(toEnd ? e - n + k : s + k, items[k]);
      s = e;
    }
  }
  return g;
}

/* ------------------------------ 迷雾 ------------------------------ */
export function reveal(grid: Grid): Grid {
  const R = grid.length;
  const C = grid[0].length;
  let changed = false;
  const g = grid.map((row, r) =>
    row.map((t, c) => {
      if (!t || !t.veil) return t;
      const open = DIRS.some(([dr, dc]) => {
        const rr = r + dr;
        const cc = c + dc;
        return rr < 0 || cc < 0 || rr >= R || cc >= C || grid[rr][cc] === null;
      });
      if (open) {
        changed = true;
        return { ...t, veil: false };
      }
      return t;
    }),
  );
  return changed ? g : grid;
}

/* ------------------------------ 可解性求解 ------------------------------ */
export type Solve = 'win' | 'dead' | 'unknown';

/**
 * 对一张棋盘结论的三态表述（与 Solve 一一对应）：
 * - solvable：已找到一条完整消除序列（可以直接回放验证）
 * - unwinnable：穷尽搜索证明无解（这才是真正的死局）
 * - unknown：搜索超出预算，既不能证明可解，也不能证明无解
 */
export type Verdict = 'solvable' | 'unwinnable' | 'unknown';
export const verdictOf = (s: Solve): Verdict => (s === 'win' ? 'solvable' : s === 'dead' ? 'unwinnable' : 'unknown');

/**
 * 洗牌结果的可信度：
 * - solvable：附带消除序列 order，可逐步回放验证，无需再求解
 * - unverified：兜底分支，只保证开局有合法走法，没有可解证明
 */
export type Certified = 'solvable' | 'unverified';

/** 执行一步消除：移除两张牌 → 重力 → 揭开红幕 */
export function applyMove(g: Grid, a: Pt, b: Pt, gravity: Gravity): Grid {
  const h = g.map((r) => r.slice());
  h[a[0]][a[1]] = null;
  h[b[0]][b[1]] = null;
  return reveal(applyGravity(h, gravity));
}

/** 暴露的牌数：至少有一侧是空位或棋盘边界的牌（立柱与红幕中的牌不计入） */
export function exposedCount(g: Grid): number {
  const R = g.length;
  let n = 0;
  for (let r = 0; r < R; r++) {
    const C = g[r].length;
    for (let c = 0; c < C; c++) {
      const t = g[r][c];
      if (!t || t.wall || t.veil) continue;
      const open =
        r === 0 || c === 0 || r === R - 1 || c === C - 1 ||
        !g[r - 1][c] || !g[r + 1][c] || !g[r][c - 1] || !g[r][c + 1];
      if (open) n++;
    }
  }
  return n;
}

const keyOf = (g: Grid) =>
  g.map((row) => row.map((c) => (c ? (c.wall ? '#' : (c.veil ? '?' : '') + c.t) : '.')).join(',')).join(';');

/**
 * 带记忆的深度优先搜索，判断棋盘能否被完全清空（不借助洗牌）。
 * - win：找到了一条完整的消除序列
 * - dead：穷尽搜索后证明无解
 * - unknown：超出节点预算，无法下结论
 */
export function solveBoard(start: Grid, gravity: Gravity, budget: number): Solve {
  const seen = new Set<string>();
  let nodes = 0;
  let exhausted = false;
  const dfs = (g: Grid): boolean => {
    if (countTiles(g) === 0) return true;
    if (++nodes > budget) {
      exhausted = true;
      return false;
    }
    const k = keyOf(g);
    if (seen.has(k)) return false;
    seen.add(k);
    // 走子排序：优先尝试走完后暴露在外的牌更多的一对（被压住的牌少，后续更容易连通）。
    // 只用 O(格子数) 的启发式，不做逐子节点的全局可连统计，代价几乎不增加。
    const kids = allMoves(g).map(([a, b]) => {
      const h = applyMove(g, a, b, gravity);
      return { h, score: exposedCount(h) };
    });
    kids.sort((x, y) => y.score - x.score);
    for (const kid of kids) {
      if (dfs(kid.h)) return true;
      if (exhausted) return false;
    }
    return false;
  };
  if (dfs(start)) return 'win';
  return exhausted ? 'unknown' : 'dead';
}

/**
 * 智能提示：优先给出“走完之后棋盘仍然可解”的一对；
 * 若无法找到，则退而选择走完之后剩余可连对数最多的一对。
 */
export function findHint(g: Grid, gravity: Gravity): { a: Pt; b: Pt } | null {
  const all = allMoves(g);
  if (all.length === 0) return null;
  // 候选过多时随机抽样，控制计算量（每个候选都要重新统计剩余可连对数）
  const moves = all.length > HINT_SAMPLE ? shuffleArr(all).slice(0, HINT_SAMPLE) : all;
  const scored = moves.map(([a, b]) => {
    const h = applyMove(g, a, b, gravity);
    return { a, b, h, mob: allMoves(h).length };
  });
  scored.sort((x, y) => y.mob - x.mob);
  for (const s of scored.slice(0, HINT_CANDIDATES)) {
    if (solveBoard(s.h, gravity, HINT_BUDGET) === 'win') return { a: s.a, b: s.b };
  }
  return { a: scored[0].a, b: scored[0].b };
}

/* ------------------------------ 构造解 ------------------------------ */
/**
 * 从当前棋盘出发，随机地一步步消除可连通的配对，直到清空。
 * 返回按消除顺序排列的「牌 id 配对」，它本身就是一条合法解。
 * 由于配对按牌对象的 id 记录，重力移动牌的位置不会影响结果。
 */
export function solutionOrder(
  start: Grid,
  gravity: Gravity,
  budget: number,
  rand: Rand = Math.random,
): [number, number][] | null {
  let nodes = 0;
  const order: [number, number][] = [];
  const dfs = (g: Grid): boolean => {
    if (countTiles(g) === 0) return true;
    if (++nodes > budget) return false;
    for (const [a, b] of sampleMoves(g, CONSTRUCT_BRANCH, rand)) {
      const ida = g[a[0]][a[1]]!.id;
      const idb = g[b[0]][b[1]]!.id;
      order.push([ida, idb]);
      if (dfs(applyMove(g, a, b, gravity))) return true;
      order.pop();
      if (nodes > budget) return false;
    }
    return false;
  };
  return dfs(start) ? order : null;
}

/** 随机采样若干可连通的配对（不要求穷尽，用于快速构造解） */
function sampleMoves(g: Grid, max: number, rand: Rand): [Pt, Pt][] {
  const pts: Pt[] = [];
  g.forEach((row, r) =>
    row.forEach((c, cc) => {
      if (c && !c.wall && !c.veil) pts.push([r, cc]);
    }),
  );
  const anchors = shuffleArr(pts, rand);
  const out: [Pt, Pt][] = [];
  for (const a of anchors) {
    if (out.length >= max) break;
    const partners = shuffleArr(pts, rand);
    for (const b of partners) {
      if (b !== a && findPath(g, a, b)) {
        out.push([a, b]);
        break;
      }
    }
  }
  return out;
}

/** 把一组「配对的角色类型」随机分配到一条消除序列的每一对牌上 */
function assignTypes(start: Grid, order: [number, number][], pairTypes: string[]): Grid {
  const byId = new Map<number, string>();
  order.forEach(([ida, idb], k) => {
    byId.set(ida, pairTypes[k]);
    byId.set(idb, pairTypes[k]);
  });
  return start.map((row) =>
    row.map((c) => (c && !c.wall ? { ...c, t: byId.get(c.id) ?? c.t } : c)),
  );
}

/* ------------------------------ 洗牌 ------------------------------ */
/**
 * 洗牌：保持每张牌的位置与红幕状态不变，只重新分配角色类型（每种类型的数量不变）。
 * 返回的结果附带可信度：构造成功时携带消除序列（可回放验证），否则标记为 unverified。
 */
export interface Shuffled {
  grid: Grid;
  order: [number, number][] | null;
  verdict: Certified;
}

const FALLBACK_VERIFY_BUDGET = 4000;

export function shuffleCertified(grid: Grid, gravity: Gravity, rand: Rand = Math.random): Shuffled {
  const counts = new Map<string, number>();
  grid.forEach((row) =>
    row.forEach((c) => {
      if (c && !c.wall) counts.set(c.t, (counts.get(c.t) ?? 0) + 1);
    }),
  );
  // 每种类型的数量都是偶数（成对出现），每一对对应一个配对类型
  const pairTypes: string[] = [];
  counts.forEach((n, t) => {
    for (let i = 0; i < Math.floor(n / 2); i++) pairTypes.push(t);
  });
  const shuffled = shuffleArr(pairTypes, rand);
  for (let k = 0; k < CONSTRUCT_ATTEMPTS; k++) {
    const order = solutionOrder(grid, gravity, CONSTRUCT_BUDGET, rand);
    if (order && order.length === shuffled.length) {
      // 消除序列即证明：同一对牌的类型一致，位置与红幕不变，因此回放一定成立
      return { grid: assignTypes(grid, order, shuffleArr(shuffled, rand)), order, verdict: 'solvable' };
    }
  }
  // 兜底：随机分配。这里没有构造证明，只在求解器能给出结论时使用它的结果
  const tiles: Tile[] = [];
  const pos: Pt[] = [];
  grid.forEach((row, r) =>
    row.forEach((c, cc) => {
      if (c && !c.wall) {
        pos.push([r, cc]);
        tiles.push(c);
      }
    }),
  );
  let candidate: Grid | null = null;
  let last: Grid = grid;
  for (let k = 0; k < 40; k++) {
    const types = shuffleArr(tiles.map((t) => t.t), rand);
    const g = grid.map((r) => r.slice());
    pos.forEach(([r, c], i) => {
      g[r][c] = { ...tiles[i], t: types[i] };
    });
    last = g;
    if (!findMove(g)) continue;
    const v = solveBoard(g, gravity, FALLBACK_VERIFY_BUDGET);
    if (v === 'win') return { grid: g, order: null, verdict: 'solvable' };
    if (v === 'unknown' && !candidate) candidate = g;
  }
  if (candidate) return { grid: candidate, order: null, verdict: 'unverified' };
  const stripped = last.map((row) => row.map((c) => (c && c.veil ? { ...c, veil: false } : c)));
  return { grid: stripped, order: null, verdict: 'unverified' };
}

export function shuffleGrid(grid: Grid, gravity: Gravity, rand: Rand = Math.random): Grid {
  return shuffleCertified(grid, gravity, rand).grid;
}

/* ------------------------------ 生成 ------------------------------ */
export function pickTypes(level: Level, count: number, rand: Rand = Math.random): string[] {
  const inPool = CHARACTERS.filter((c) => level.pool === 'all' || level.pool.includes(c.u)).map((c) => c.id);
  const rest = CHARACTERS.filter((c) => !inPool.includes(c.id)).map((c) => c.id);
  const all = [...shuffleArr(inPool, rand), ...shuffleArr(rest, rand)];
  return all.slice(0, Math.min(count, all.length));
}

/** 本关使用的角色中，有多少来自主题宇宙之外（跨宇宙客串） */
export function guestCount(level: Level): number {
  if (level.pool === 'all') return 0;
  const pool = CHARACTERS.filter((c) => (level.pool as UniverseId[]).includes(c.u)).length;
  const pairs = Math.floor(layout(level).tiles.length / 2);
  return Math.max(0, Math.min(level.types, pairs) - pool);
}

/** 棋盘上实际出现的客串宇宙（去重） */
export function guestUniverses(level: Level, grid: Grid): UniverseId[] {
  if (level.pool === 'all') return [];
  const pool = level.pool as UniverseId[];
  const out = new Set<UniverseId>();
  grid.forEach((row) =>
    row.forEach((c) => {
      if (!c || c.wall) return;
      const u = CHAR_MAP[c.t]?.u;
      if (u && !pool.includes(u)) out.add(u);
    }),
  );
  return [...out];
}

/**
 * 生成一张保证可以清空的棋盘：先按关卡形状排布牌位（含立柱、红幕），
 * 再通过「构造解」为每一对分配角色类型。
 */
export function buildGrid(level: Level, rand: Rand = Math.random): Grid {
  return buildGridWithOrder(level, rand).grid;
}

/** 同 buildGrid，同时返回实际采用的消除序列（用于测试与回放验证；order 为 null 表示走了兜底分支） */
export interface Built {
  grid: Grid;
  order: [number, number][] | null;
  verdict: Certified;
}

export function buildGridWithOrder(level: Level, rand: Rand = Math.random): Built {
  const { rows: R, cols: C } = level;
  const { tiles, walls } = layout(level);
  const pairs = tiles.length / 2;
  const types = pickTypes(level, Math.min(level.types, pairs), rand);
  // 每一对的类型：按角色轮换，再打乱顺序，保证各角色的对数尽量均匀
  const pairTypes = shuffleArr(
    Array.from({ length: pairs }, (_, i) => types[i % types.length]),
    rand,
  );

  const base: Grid = Array.from({ length: R }, () => Array<Cell>(C).fill(null));
  tiles.forEach(([r, c]) => {
    base[r][c] = { id: nextId(), t: '', veil: level.veil };
  });
  walls.forEach(([r, c]) => {
    base[r][c] = { id: nextId(), t: '#', veil: false, wall: true };
  });
  const occ = level.veil ? reveal(base) : base;

  for (let k = 0; k < CONSTRUCT_ATTEMPTS; k++) {
    const order = solutionOrder(occ, level.gravity, CONSTRUCT_BUDGET, rand);
    if (order && order.length === pairs) {
      return { grid: assignTypes(occ, order, pairTypes), order, verdict: 'solvable' };
    }
  }
  // 极少发生：构造失败时退回随机分配，至少保证开局有合法走法
  let last: Grid = occ;
  for (let attempt = 0; attempt < 40; attempt++) {
    const list = shuffleArr(pairTypes.concat(pairTypes), rand);
    const g = occ.map((r) => r.slice());
    tiles.forEach(([r, c], i) => {
      g[r][c] = { ...occ[r][c]!, t: list[i] };
    });
    last = g;
    if (findMove(g)) return { grid: g, order: null, verdict: 'unverified' };
  }
  return { grid: last, order: null, verdict: 'unverified' };
}

export const countTiles = (g: Grid) => g.reduce((n, row) => n + row.filter((c) => c && !c.wall).length, 0);

/* ------------------------------ 运行状态 ------------------------------ */
/** 道具结转库：上一关通关后剩余的道具，下一关开局自动带入 */
export interface Bank {
  hints: number;
  shuffles: number;
  coffee: number;
}
export const EMPTY_BANK: Bank = { hints: 0, shuffles: 0, coffee: 0 };

export interface Run {
  levelId: number;
  grid: Grid;
  timeLeft: number;
  totalTime: number;
  score: number;
  combo: number;
  maxCombo: number;
  hints: number;
  shuffles: number;
  coffee: number;
  pairsDone: number;
  pairsTotal: number;
  mistakes: number;
  found: string[]; // 本局新发现的角色
  carried: Bank; // 本局开局时从结转库带入的道具
}

export function newRun(level: Level, bank: Bank = EMPTY_BANK, grid?: Grid): Run {
  const g = grid ?? buildGrid(level);
  const total = levelTime(level);
  return {
    levelId: level.id,
    grid: g,
    timeLeft: total,
    totalTime: total,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hints: level.hints + bank.hints,
    shuffles: level.shuffles + bank.shuffles,
    coffee: level.coffee + bank.coffee,
    pairsDone: 0,
    pairsTotal: countTiles(g) / 2,
    mistakes: 0,
    found: [],
    carried: { ...bank },
  };
}
