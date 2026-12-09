import { describe, expect, it } from 'vitest';
import { hashSeed, intBelow, seededRand, shuffleWith } from '../rng';

const take = (rand: () => number, n: number) => Array.from({ length: n }, () => rand());

describe('可复现随机数', () => {
  it('同一种子得到同一串数字，不同种子得到不同的数字', () => {
    expect(take(seededRand(42), 8)).toEqual(take(seededRand(42), 8));
    expect(take(seededRand(42), 8)).not.toEqual(take(seededRand(43), 8));
  });

  it('输出始终落在 [0, 1) 之间', () => {
    const xs = take(seededRand(2026), 5000);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('FNV-1a 哈希稳定，且与已知取值一致', () => {
    expect(hashSeed('')).toBe(0x811c9dc5);
    expect(hashSeed('a')).toBe(0xe40c292c);
    expect(hashSeed('lynchlink-daily:2026-12-09')).toBe(hashSeed('lynchlink-daily:2026-12-09'));
  });

  it('shuffleWith 只做置换：元素不丢不增，且不修改原数组', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffleWith(src, seededRand(9));
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
    expect(shuffleWith(src, seededRand(9))).toEqual(out);
  });

  it('intBelow 的结果在 [0, n) 之间，即使随机数恰好接近 1', () => {
    expect(intBelow(() => 0.9999999, 5)).toBe(4);
    expect(intBelow(() => 0, 5)).toBe(0);
    const rand = seededRand(5);
    for (let i = 0; i < 1000; i++) {
      const v = intBelow(rand, 7);
      expect(v >= 0 && v < 7).toBe(true);
    }
  });

  it('分布大致均匀（4 个桶，每个约 25%）', () => {
    const rand = seededRand(777);
    const buckets = [0, 0, 0, 0];
    for (let i = 0; i < 20000; i++) buckets[intBelow(rand, 4)]++;
    for (const b of buckets) expect(b).toBeGreaterThan(4600);
    for (const b of buckets) expect(b).toBeLessThan(5400);
  });
});
