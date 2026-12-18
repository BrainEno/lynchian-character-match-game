import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { FIT_MAX, FIT_MIN_MOUSE, FIT_MIN_TOUCH, FIT_MIN_TOUCH_WIDE, boardBox, maxFitSize, resolveCardSize } from '../fit';

/** 覆盖手机竖/横屏、平板、桌面笔记本与带鱼屏的典型 .board-area 尺寸 */
const areas: [number, number][] = [
  [320, 400],
  [375, 600],
  [390, 660],
  [414, 750],
  [640, 360],
  [768, 400],
  [800, 600],
  [1024, 640],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1512, 860],
  [1568, 740],
  [1920, 960],
  [2560, 1300],
];

const fits = (size: number, cols: number, rows: number, areaW: number, areaH: number) => {
  const box = boardBox(size, cols, rows);
  return box.W <= areaW - 12 && box.H <= areaH - 12;
};

describe('棋盘卡片尺寸自适应（fit）', () => {
  it('boardBox 与渲染用的布局公式一致（抽查已知值）', () => {
    const b = boardBox(100, 8, 5);
    expect(b.h).toBe(120);
    expect(b.gap).toBe(7);
    expect(b.pw).toBe(107);
    expect(b.padX).toBe(54);
    expect(b.W).toBe(8 * 107 - 7 + 108);
    expect(b.H).toBe(5 * 127 - 7 + 128);
  });

  it('桌面端：全部 60 关 × 各种窗口尺寸，自适应后棋盘完整落在可视区内', () => {
    for (const lv of LEVELS) {
      for (const [areaW, areaH] of areas) {
        const { size } = resolveCardSize({ areaW, areaH, cols: lv.cols, rows: lv.rows, auto: true, cardSize: 64, coarse: false });
        expect(size).toBeGreaterThanOrEqual(FIT_MIN_MOUSE);
        expect(size).toBeLessThanOrEqual(FIT_MAX);
        if (!fits(size, lv.cols, lv.rows, areaW, areaH)) {
          // 只有「连最小尺寸都放不下」的极端小窗才允许溢出（此时由滚动提示兜底）
          expect(size).toBe(FIT_MIN_MOUSE);
        }
      }
    }
  });

  it('手动尺寸同样截到可视区能容纳的上限：不再出现「必须滚动才能看全」的棋盘', () => {
    for (const lv of LEVELS) {
      for (const [areaW, areaH] of areas) {
        const { size, cap } = resolveCardSize({ areaW, areaH, cols: lv.cols, rows: lv.rows, auto: false, cardSize: 110, coarse: false });
        expect(size).toBe(Math.min(110, cap));
        if (size > FIT_MIN_MOUSE) expect(fits(size, lv.cols, lv.rows, areaW, areaH)).toBe(true);
      }
    }
  });

  it('回归：截图场景——第 2 关（8×5）在 1568×740 的窗口里必须完整放下底行', () => {
    const { size } = resolveCardSize({ areaW: 1568, areaH: 740, cols: 8, rows: 5, auto: true, cardSize: 110, coarse: false });
    const box = boardBox(size, 8, 5);
    expect(box.W).toBeLessThanOrEqual(1568 - 12);
    expect(box.H).toBeLessThanOrEqual(740 - 12);
    // 旧版估算公式在这里会给出 100px、实际占位 756px（超出 728px 可用高度 → 底行被截断）；
    // 新版精确反查得到 96px → 725px，完整放下
    expect(size).toBeLessThanOrEqual(98);
  });

  it('触屏：尺寸不低于手指可点下限，即使那意味着棋盘需要滚动', () => {
    // 14×8 的大关卡在小屏上放不下，但仍然不能低于可点下限
    const narrow = resolveCardSize({ areaW: 375, areaH: 420, cols: 14, rows: 8, auto: true, cardSize: 64, coarse: true });
    expect(narrow.size).toBeGreaterThanOrEqual(FIT_MIN_TOUCH);
    const wide = resolveCardSize({ areaW: 414, areaH: 420, cols: 14, rows: 8, auto: true, cardSize: 64, coarse: true });
    expect(wide.size).toBeGreaterThanOrEqual(FIT_MIN_TOUCH_WIDE);
    // 放得下的时候触屏同样精确贴合，不溢出
    const ok = resolveCardSize({ areaW: 1568, areaH: 740, cols: 8, rows: 5, auto: true, cardSize: 64, coarse: true });
    expect(fits(ok.size, 8, 5, 1568, 740)).toBe(true);
  });

  it('maxFitSize 找到的确实是「再大一格就放不下」的最大值', () => {
    for (const [areaW, areaH] of [
      [1024, 640],
      [1568, 740],
      [375, 600],
    ]) {
      const availW = areaW - 12;
      const availH = areaH - 12;
      const best = maxFitSize(availW, availH, 8, 5);
      const box = boardBox(best, 8, 5);
      expect(box.W).toBeLessThanOrEqual(availW);
      expect(box.H).toBeLessThanOrEqual(availH);
      if (best < FIT_MAX) {
        const next = boardBox(best + 1, 8, 5);
        expect(next.W > availW || next.H > availH).toBe(true);
      }
    }
  });
});
