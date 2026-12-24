import { useEffect, useState } from 'react';
import { SPRITE_MAP } from '../data/sprites';

const BASE = import.meta.env.BASE_URL || './';

interface Props {
  id: string;
  /** walk: 从左侧走入亮相；pose: 原地循环标志动作 */
  variant?: 'walk' | 'pose';
  size?: number;
  playKey?: number;
  loop?: boolean;
  paused?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * 轻量级四帧手绘雪碧图播放器（纯 CSS steps() 驱动，零第三方依赖）。
 * - 透明 RGBA WebP，直接叠在包豪斯档案纸面上
 * - 加载失败静默隐藏，不影响主流程
 * - 支持 paused 状态（供收藏馆红幕拉开前静止待机）
 * - 自动遵循 prefers-reduced-motion
 */
export function SpriteCameo({
  id,
  variant,
  size = 112,
  playKey = 0,
  loop = true,
  paused = false,
  className,
  ariaLabel,
}: Props) {
  const meta = SPRITE_MAP[id];
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [id]);

  if (!meta || failed) return null;

  const mode = variant ?? meta.motion;
  const duration = (meta.frames / meta.fps).toFixed(2);
  const src = `${BASE}sprites/${meta.file}`;
  const animKey = `${id}-${playKey}-${mode}`;

  return (
    <div
      className={[
        'sprite-cameo',
        mode === 'walk' ? 'is-walk' : 'is-pose',
        loop ? 'is-loop' : 'is-once',
        paused ? 'is-paused' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ['--sprite-size' as string]: `${size}px`,
        ['--sprite-frames' as string]: String(meta.frames),
        ['--sprite-dur' as string]: `${duration}s`,
      }}
      role="img"
      aria-label={ariaLabel ?? `${id} ${meta.caption}`}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
        onError={() => setFailed(true)}
      />
      <div className="sprite-cameo-track" key={animKey}>
        <div
          className="sprite-cameo-actor"
          style={{
            backgroundImage: `url("${src}")`,
          }}
        />
      </div>
    </div>
  );
}
