import type { ReactNode } from 'react';

export const INK = '#0a090b';
export const S = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: 'round' as const };
export type Art = () => ReactNode;

export function spikeD(
  cx: number,
  cy: number,
  r1: number,
  r2: number,
  n: number,
  seed = 1,
  a0 = 0,
  a1 = Math.PI * 2,
) {
  let d = '';
  const p = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const aa = a0 + ((a1 - a0) * i) / n;
    const ab = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const ac = a0 + ((a1 - a0) * (i + 1)) / n;
    const j = 0.72 + 0.55 * Math.abs(Math.sin(i * seed * 2.17 + seed));
    d += (i === 0 ? 'M' : 'L') + p(aa, r1) + ' L' + p(ab, r2 * j) + ' L' + p(ac, r1);
  }
  return d + 'Z';
}

export const Eyes = ({
  x = 50,
  y = 44,
  dx = 8,
  rx = 3.2,
  ry = 2.4,
  px = 0,
  py = 0,
  pr = 1.3,
  fill = '#fff',
}: {
  x?: number;
  y?: number;
  dx?: number;
  rx?: number;
  ry?: number;
  px?: number;
  py?: number;
  pr?: number;
  fill?: string;
}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={x + s * dx} cy={y} rx={rx} ry={ry} fill={fill} stroke={INK} strokeWidth="1" />
        <circle cx={x + s * dx + px} cy={y + py} r={pr} fill={INK} />
      </g>
    ))}
  </g>
);

export const Bust = ({ fill, w = 36, y = 78, stroke = INK }: { fill: string; w?: number; y?: number; stroke?: string }) => (
  <path
    d={`M${50 - w} 121 Q${50 - w} ${y + 6} ${50 - w * 0.55} ${y} L${50 + w * 0.55} ${y} Q${50 + w} ${y + 6} ${50 + w} 121Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth="1.5"
    strokeLinejoin="round"
  />
);

export const Neck = ({ fill, y = 62, h = 18 }: { fill: string; y?: number; h?: number }) => (
  <rect x="43" y={y} width="14" height={h} fill={fill} stroke={INK} strokeWidth="1.2" />
);

export const Steam = ({ x, y, c = '#fff', o = 0.55 }: { x: number; y: number; c?: string; o?: number }) => (
  <path
    d={`M${x} ${y} q-5 -7 1 -13 q5 -6 -1 -13`}
    stroke={c}
    opacity={o}
    fill="none"
    strokeWidth="2"
    strokeLinecap="round"
  />
);
