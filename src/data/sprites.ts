export interface SpriteMeta {
  file: string;
  frames: number;
  fps: number;
  motion: 'walk' | 'pose';
  caption: string;
}

/** 首批 4 位标志角色的透明 RGBA 四帧雪碧图配置 */
export const SPRITE_MAP: Record<string, SpriteMeta> = {
  cooper: {
    file: 'cooper.webp',
    frames: 4,
    fps: 4,
    motion: 'walk',
    caption: '咖啡与竖拇指',
  },
  mfap: {
    file: 'mfap.webp',
    frames: 4,
    fps: 2.8,
    motion: 'walk',
    caption: '红房间爵士舞步',
  },
  loglady: {
    file: 'loglady.webp',
    frames: 4,
    fps: 3.5,
    motion: 'pose',
    caption: '聆听圆木低语',
  },
  laura: {
    file: 'laura.webp',
    frames: 4,
    fps: 3.5,
    motion: 'pose',
    caption: '与此同时……',
  },
};

export function hasSprite(id: string): boolean {
  return id in SPRITE_MAP;
}
