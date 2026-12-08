import { CHARACTERS } from './data/characters';
import type { Gravity, Level, Shape } from './levels';

export interface Tile {
  id: number;
  t: string;
  veil: boolean;
  wall?: boolean;
}
export type Cell = Tile | null;
export type Grid = Cell[][];
export type Pt = [number, number];

let uid = 1;
export const nextId = () => uid++;
export const syncIds = (g: Grid) => {
  g.forEach((r) => r.forEach((c) => c && c.id >= uid && (uid = c.id + 1)));
};

export function shuffleArr<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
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

/* ------------------------------ 洗牌 ------------------------------ */
export function shuffleGrid(grid: Grid): Grid {
  const pos: Pt[] = [];
  const tiles: Tile[] = [];
  grid.forEach((row, r) =>
    row.forEach((c, cc) => {
      if (c && !c.wall) {
        pos.push([r, cc]);
        tiles.push(c);
      }
    }),
  );
  let last = grid;
  for (let k = 0; k < 80; k++) {
    const types = shuffleArr(tiles.map((t) => t.t));
    const g = grid.map((r) => r.slice());
    pos.forEach(([r, c], i) => {
      g[r][c] = { ...tiles[i], t: types[i] };
    });
    last = g;
    if (findMove(g)) return g;
  }
  return last.map((row) => row.map((c) => (c && c.veil ? { ...c, veil: false } : c)));
}

/* ------------------------------ 生成 ------------------------------ */
export function pickTypes(level: Level, count: number): string[] {
  const inPool = CHARACTERS.filter((c) => level.pool === 'all' || level.pool.includes(c.u)).map((c) => c.id);
  const rest = CHARACTERS.filter((c) => !inPool.includes(c.id)).map((c) => c.id);
  const all = [...shuffleArr(inPool), ...shuffleArr(rest)];
  return all.slice(0, Math.min(count, all.length));
}

export function buildGrid(level: Level): Grid {
  const { rows: R, cols: C } = level;
  const { tiles, walls } = layout(level);
  const pairs = tiles.length / 2;
  const types = pickTypes(level, Math.min(level.types, pairs));
  for (let attempt = 0; attempt < 60; attempt++) {
    const list: string[] = [];
    for (let i = 0; i < pairs; i++) {
      const t = types[i % types.length];
      list.push(t, t);
    }
    const mixed = shuffleArr(list);
    const g: Grid = Array.from({ length: R }, () => Array<Cell>(C).fill(null));
    tiles.forEach(([r, c], i) => {
      g[r][c] = { id: nextId(), t: mixed[i], veil: level.veil };
    });
    walls.forEach(([r, c]) => {
      g[r][c] = { id: nextId(), t: '#', veil: false, wall: true };
    });
    const rg = level.veil ? reveal(g) : g;
    if (findMove(rg)) return rg;
  }
  // 兜底
  const g: Grid = Array.from({ length: R }, () => Array<Cell>(C).fill(null));
  tiles.forEach(([r, c], i) => {
    g[r][c] = { id: nextId(), t: types[Math.floor(i / 2) % types.length], veil: false };
  });
  walls.forEach(([r, c]) => {
    g[r][c] = { id: nextId(), t: '#', veil: false, wall: true };
  });
  return g;
}

export const countTiles = (g: Grid) => g.reduce((n, row) => n + row.filter((c) => c && !c.wall).length, 0);

/* ------------------------------ 运行状态 ------------------------------ */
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
}

export function newRun(level: Level): Run {
  const grid = buildGrid(level);
  const total = levelTime(level);
  return {
    levelId: level.id,
    grid,
    timeLeft: total,
    totalTime: total,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hints: level.hints,
    shuffles: level.shuffles,
    coffee: level.coffee,
    pairsDone: 0,
    pairsTotal: countTiles(grid) / 2,
    mistakes: 0,
    found: [],
  };
}
