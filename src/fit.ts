/**
 * 连连看棋盘的卡片尺寸自适应（纯计算，无 DOM 依赖）。
 *
 * 渲染时棋盘的真实占位由 boardBox 决定；自适应必须用**同一套公式**二分反查
 * “能完整放进可视区的最大卡片宽度”，而不是用近似公式估算——
 * 旧版估算会高估可容纳尺寸（padding / gap 没算准），导致棋盘底部超出可视区，
 * 用户必须滚动才能看到最后一行卡片。
 */

/** 自适应卡片宽度下限（像素）。触屏设备下限更高，避免卡片小到点不准。 */
export const FIT_MIN_TOUCH = 30;
export const FIT_MIN_TOUCH_WIDE = 34;
export const FIT_MIN_MOUSE = 24;
/** 卡片宽度上限（像素）：再大棋盘就显得笨重了 */
export const FIT_MAX = 110;

/** 棋盘在给定卡片宽度下的真实占位尺寸。渲染（Game 的 G）与自适应搜索必须共用这一套公式。 */
export function boardBox(size: number, cols: number, rows: number) {
  const w = size;
  const h = Math.round(size * 1.2);
  // 小卡片时收紧间距与边距，给窄屏多留一点可用空间
  const gap = size <= 34 ? 2 : Math.max(3, Math.round(size * 0.07));
  const pw = w + gap;
  const ph = h + gap;
  const padX = Math.max(10, Math.round(pw * (size <= 40 ? 0.42 : 0.5)));
  const padY = Math.max(10, Math.round(ph * (size <= 40 ? 0.42 : 0.5)));
  return { w, h, gap, pw, ph, padX, padY, W: cols * pw - gap + padX * 2, H: rows * ph - gap + padY * 2 };
}

/**
 * 在 [lo, hi] 内二分查找能完整放进 availW × availH 的最大卡片宽度。
 * boardBox 的 W / H 随 size 单调不减，二分成立；连 lo 都放不下时返回 lo - 1。
 */
export function maxFitSize(
  availW: number,
  availH: number,
  cols: number,
  rows: number,
  lo: number = FIT_MIN_MOUSE,
  hi: number = FIT_MAX,
): number {
  let best = lo - 1;
  let a = lo;
  let b = hi;
  while (a <= b) {
    const mid = (a + b) >> 1;
    const box = boardBox(mid, cols, rows);
    if (box.W <= availW && box.H <= availH) {
      best = mid;
      a = mid + 1;
    } else {
      b = mid - 1;
    }
  }
  return best;
}

export interface FitInput {
  /** .board-area 的可视尺寸（含上下左右各 6px 内边距） */
  areaW: number;
  areaH: number;
  cols: number;
  rows: number;
  /** 设置里的「自适应」开关 */
  auto: boolean;
  /** 设置里的手动卡片尺寸（24–110） */
  cardSize: number;
  /** 触屏设备（pointer: coarse） */
  coarse: boolean;
}

/**
 * 解析实际使用的卡片尺寸。
 * - 自适应：取能完整放下的最大尺寸（触屏不低于可点下限——宁可滚动也不可点不准）
 * - 手动：也一律截到「刚好放得下」的上限——桌面端任何情况下棋盘都完整可见，不需要滚动
 *
 * 返回 cap：当前可视区能容纳的最大卡片宽度（供滑杆上限显示）。
 */
export function resolveCardSize({ areaW, areaH, cols, rows, auto, cardSize, coarse }: FitInput): { size: number; cap: number } {
  const exact = maxFitSize(areaW - 12, areaH - 12, cols, rows); // .board-area 左右/上下各 6px 内边距
  const cap = Math.max(FIT_MIN_MOUSE, exact);
  const minFit = coarse ? (areaW >= 400 ? FIT_MIN_TOUCH_WIDE : FIT_MIN_TOUCH) : FIT_MIN_MOUSE;
  const size = auto ? Math.max(minFit, cap) : Math.min(cardSize, cap);
  return { size, cap };
}
