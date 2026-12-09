/**
 * 可复现的伪随机数。
 *
 * 游戏的随机性全部通过这里的 Rand 注入：默认仍使用 Math.random（普通对局），
 * 每日挑战则使用由日期派生的种子，保证同一天的所有玩家拿到同一张棋盘。
 */

/** 返回 [0, 1) 之间的数，签名与 Math.random 一致 */
export type Rand = () => number;

/** FNV-1a 32 位哈希：把任意字符串稳定地映射成无符号整数种子 */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32：体积小、分布均匀的种子化生成器。同一个种子永远得到同一串数字 */
export function seededRand(seed: number): Rand {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates 洗牌（返回新数组，不修改原数组） */
export function shuffleWith<T>(a: T[], rand: Rand = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** 取一个 [0, n) 之间的整数 */
export function intBelow(rand: Rand, n: number): number {
  return Math.min(n - 1, Math.floor(rand() * n));
}
