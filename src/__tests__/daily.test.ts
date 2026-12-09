import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { replay } from './helpers';
import {
  boardFingerprint,
  dailyBoard,
  dailyPlan,
  dateKey,
  dayDiff,
  isDateKey,
  previousKey,
} from '../daily';

describe('日期工具', () => {
  it('dateKey 使用本地日期，并补齐前导零', () => {
    expect(dateKey(new Date(2026, 11, 9, 23, 30))).toBe('2026-12-09');
    expect(dateKey(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01');
  });

  it('isDateKey 能识别不存在的日期', () => {
    expect(isDateKey('2028-02-29')).toBe(true);
    expect(isDateKey('2027-02-29')).toBe(false);
    expect(isDateKey('2026-1-1')).toBe(false);
    expect(isDateKey('2026-12-09T00:00')).toBe(false);
    expect(isDateKey(20261209)).toBe(false);
  });

  it('dayDiff 按日历天计算，跨月、跨闰年正确', () => {
    expect(dayDiff('2026-12-31', '2027-01-01')).toBe(1);
    expect(dayDiff('2028-02-28', '2028-03-01')).toBe(2); // 2028 是闰年
    expect(dayDiff('2027-02-28', '2027-03-01')).toBe(1);
    expect(dayDiff('2026-12-09', '2026-12-01')).toBe(-8);
    expect(dayDiff('2026-12-09', '2026-12-09')).toBe(0);
  });

  it('previousKey 处理跨年与闰年', () => {
    expect(previousKey('2027-01-01')).toBe('2026-12-31');
    expect(previousKey('2028-03-01')).toBe('2028-02-29');
    expect(previousKey('2026-12-09')).toBe('2026-12-08');
  });
});

describe('每日挑战', () => {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 11, 9 + i));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  });

  it('同一天的关卡与种子固定，关卡必须存在于 LEVELS 中', () => {
    const a = dailyPlan('2026-12-09');
    expect(dailyPlan('2026-12-09')).toEqual(a);
    expect(LEVELS.some((l) => l.id === a.levelId)).toBe(true);
  });

  it('同一天生成的棋盘完全相同（类型与位置）', () => {
    const a = dailyBoard('2026-12-09');
    const b = dailyBoard('2026-12-09');
    expect(boardFingerprint(a.grid)).toBe(boardFingerprint(b.grid));
    expect(a.level.id).toBe(b.level.id);
    expect(a.seed).toBe(b.seed);
  });

  it('相邻日期的挑战明显不同：关卡分布足够分散', () => {
    const ids = new Set(days.map((k) => dailyPlan(k).levelId));
    expect(ids.size).toBeGreaterThanOrEqual(10);
  });

  it('每日棋盘都有可回放的消除证明（最近 30 天）', () => {
    for (const k of days) {
      const b = dailyBoard(k);
      expect(b.verdict, k).toBe('solvable');
      expect(b.order, k).not.toBeNull();
      replay(b.grid, b.level.gravity, b.order!);
    }
  });

  it('未知或非法日期不会崩溃（同样得到确定的结果）', () => {
    expect(dailyBoard('1999-01-01').level.id).toBe(dailyBoard('1999-01-01').level.id);
    expect(() => dailyBoard('not-a-date')).not.toThrow();
  });
});
