import { memo, useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { Scene } from './scenes';
import type { Art } from './kit';
import { tp1 } from './charsTP1';
import { tp2 } from './charsTP2';
import { mid } from './charsMid';
import { late1 } from './charsLate1';
import { late2 } from './charsLate2';

const ART: Record<string, Art> = { ...tp1, ...tp2, ...mid, ...late1, ...late2 };

/** 将全部角色的肖像注册为 <symbol>，卡片通过 <use> 引用，既省 DOM 又保证统一画风 */
export function SpriteSheet() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
      <defs>
        <radialGradient id="g-vig" cx="50%" cy="46%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
        <linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        {CHARACTERS.map((c) => {
          const draw = ART[c.id];
          return (
            <symbol key={c.id} id={'p-' + c.id} viewBox="0 0 100 120">
              <Scene k={c.scene} />
              {draw ? draw() : null}
              <rect width="100" height="120" fill="url(#g-floor)" />
              <rect width="100" height="120" fill="url(#g-vig)" />
            </symbol>
          );
        })}
      </defs>
    </svg>
  );
}

const BASE = import.meta.env.BASE_URL || './';

export const Portrait = memo(function Portrait({ id, className }: { id: string; className?: string }) {
  const [fallback, setFallback] = useState(false);

  if (fallback) {
    return (
      <svg viewBox="0 0 100 120" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <use href={'#p-' + id} width="100" height="120" />
      </svg>
    );
  }

  return (
    <img
      src={`${BASE}cards/${id}.webp`}
      alt=""
      aria-hidden="true"
      className={className}
      style={{ objectFit: 'cover', objectPosition: 'center 25%' }}
      draggable={false}
      decoding="async"
      onError={() => setFallback(true)}
    />
  );
});
