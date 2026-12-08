import type { ReactNode } from 'react';

export type SceneKind =
  | 'lodge'
  | 'woods'
  | 'velvet'
  | 'hwy'
  | 'desert'
  | 'mulholland'
  | 'industrial'
  | 'sepia'
  | 'dune'
  | 'field'
  | 'empire'
  | 'roadhouse'
  | 'giedi';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const curtains = (base: string, light: string, dark: string) => (
  <g>
    <rect width="100" height="120" fill={dark} />
    {range(8).map((i) => {
      const w = 12.5;
      const x = i * w;
      return (
        <g key={i}>
          <path
            d={`M${x} 0 Q${x + w * 0.4} 60 ${x} 120 L${x + w} 120 Q${x + w * 0.6} 60 ${x + w} 0Z`}
            fill={i % 2 ? base : light}
            opacity="0.9"
          />
          <path d={`M${x + w * 0.5} 0 Q${x + w * 0.8} 60 ${x + w * 0.5} 120`} stroke="#000" strokeOpacity=".35" fill="none" />
        </g>
      );
    })}
  </g>
);

const chevFloor = (y = 94) => (
  <g>
    <rect y={y} width="100" height={120 - y} fill="#efeadc" />
    {range(7).map((i) => (
      <path key={i} d={`M${i * 18 - 9} 120 L${i * 18} ${y} L${i * 18 + 9} 120Z`} fill="#0b0b0d" />
    ))}
    {range(7).map((i) => (
      <path key={'b' + i} d={`M${i * 18 - 9} 120 L${i * 18} ${y + 10} L${i * 18 + 9} 120Z`} fill="#efeadc" opacity=".0" />
    ))}
    <path d={`M0 ${y} H100`} stroke="#000" strokeWidth="1.5" />
    <path d={`M0 ${y + 11} L100 ${y + 11}`} stroke="#000" strokeOpacity=".5" />
  </g>
);

const pines = (fill: string, y: number, xs: number[], s = 1) => (
  <g fill={fill}>
    {xs.map((x, i) => {
      const k = s * (0.8 + (i % 3) * 0.18);
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 -50 L9 -30 L4 -30 L12 -12 L6 -12 L15 8 L-15 8 L-6 -12 L-12 -12 L-4 -30 L-9 -30Z" />
          <rect x="-1.5" y="8" width="3" height="18" />
        </g>
      );
    })}
  </g>
);

const scenes: Record<SceneKind, () => ReactNode> = {
  lodge: () => (
    <g>
      {curtains('#8e1119', '#b81f27', '#3c050a')}
      {chevFloor(94)}
      <ellipse cx="50" cy="40" rx="36" ry="44" fill="#ff5a3a" opacity=".12" />
    </g>
  ),
  woods: () => (
    <g>
      <rect width="100" height="120" fill="#08141a" />
      <rect y="30" width="100" height="50" fill="#0f2a2e" opacity=".7" />
      <circle cx="78" cy="22" r="11" fill="#ece6c4" opacity=".9" />
      <circle cx="78" cy="22" r="18" fill="#ece6c4" opacity=".12" />
      {pines('#031010', 92, [6, 28, 70, 94], 1.15)}
      {pines('#020a0b', 112, [-4, 18, 46, 82, 104], 1.45)}
      <rect y="70" width="100" height="14" fill="#cfe3e0" opacity=".1" />
      <rect y="96" width="100" height="24" fill="#02090a" opacity=".6" />
    </g>
  ),
  velvet: () => (
    <g>
      {curtains('#1c3aa6', '#3f68e8', '#07123f')}
      <circle cx="50" cy="30" r="26" fill="#9fc0ff" opacity=".14" />
      <path d="M0 108 Q50 96 100 108 V120 H0Z" fill="#050a26" />
    </g>
  ),
  hwy: () => (
    <g>
      <rect width="100" height="120" fill="#040406" />
      <rect y="52" width="100" height="10" fill="#6b2a0e" opacity=".55" />
      <path d="M50 58 L-30 120 H130Z" fill="#15151b" />
      {range(7).map((i) => {
        const t = i / 7;
        const y = 60 + t * t * 60;
        const w = 0.4 + t * t * 5;
        return <rect key={i} x={50 - w / 2} y={y} width={w} height={2 + t * 10} fill="#e8b92c" />;
      })}
      <path d="M50 58 L8 120" stroke="#ddd" strokeOpacity=".5" />
      <path d="M50 58 L92 120" stroke="#ddd" strokeOpacity=".5" />
      <circle cx="50" cy="58" r="14" fill="#ffd27a" opacity=".16" />
      <circle cx="50" cy="58" r="3" fill="#fff4cf" opacity=".8" />
    </g>
  ),
  desert: () => (
    <g>
      <rect width="100" height="120" fill="#2b0912" />
      <rect y="28" width="100" height="22" fill="#7d1b1f" />
      <rect y="50" width="100" height="20" fill="#e2521a" />
      <rect y="70" width="100" height="22" fill="#f8a31c" />
      <circle cx="30" cy="76" r="16" fill="#ffe28a" />
      <rect y="86" width="100" height="34" fill="#0a0506" />
      {range(12).map((i) => (
        <path
          key={i}
          d={`M${i * 9 - 4} 122 Q${i * 9 - 8} 104 ${i * 9 + 1} 96 Q${i * 9 - 1} 108 ${i * 9 + 6} 100 Q${i * 9 + 4} 112 ${i * 9 + 8} 122Z`}
          fill={i % 2 ? '#ff7a1a' : '#ffc12b'}
          opacity=".92"
        />
      ))}
    </g>
  ),
  mulholland: () => (
    <g>
      <rect width="100" height="120" fill="#150a2b" />
      <rect y="40" width="100" height="40" fill="#3a0f4d" opacity=".6" />
      <rect y="70" width="100" height="14" fill="#c4308f" opacity=".35" />
      <path d="M0 96 Q22 78 44 92 Q70 70 100 90 V120 H0Z" fill="#08030f" />
      {range(26).map((i) => (
        <circle
          key={i}
          cx={(i * 37) % 100}
          cy={92 + ((i * 13) % 26)}
          r={0.9 + (i % 3) * 0.4}
          fill={['#ffd24a', '#2fd0d6', '#ff4fa8', '#fff'][i % 4]}
          opacity=".9"
        />
      ))}
      <path d="M0 88 Q50 70 100 86" stroke="#2fd0d6" strokeOpacity=".5" fill="none" strokeWidth="1.2" />
    </g>
  ),
  industrial: () => (
    <g>
      <rect width="100" height="120" fill="#151515" />
      {range(6).map((i) => (
        <g key={i}>
          <rect y={8 + i * 19} width="100" height="6" fill="#262626" />
          <rect y={8 + i * 19} width="100" height="1.5" fill="#555" />
        </g>
      ))}
      <path d="M38 0 L62 0 L96 120 L4 120Z" fill="#fff" opacity=".1" />
      {range(30).map((i) => (
        <circle key={i} cx={(i * 53) % 100} cy={(i * 29) % 120} r=".7" fill="#fff" opacity=".4" />
      ))}
      <rect y="100" width="100" height="20" fill="#080808" />
    </g>
  ),
  sepia: () => (
    <g>
      <rect width="100" height="120" fill="#2a1c10" />
      {range(11).map((r) =>
        range(6).map((c) => (
          <rect
            key={r + '-' + c}
            x={c * 18 - (r % 2) * 9}
            y={r * 11}
            width="17"
            height="10"
            fill={(r + c) % 3 ? '#4a3220' : '#3a2616'}
          />
        ))
      )}
      <circle cx="82" cy="20" r="22" fill="#ffd88a" opacity=".22" />
      <circle cx="82" cy="20" r="6" fill="#ffe7b0" />
      <rect x="81" y="26" width="2" height="94" fill="#120b06" />
      <rect y="80" width="100" height="20" fill="#d8c8a8" opacity=".14" />
      <rect y="104" width="100" height="16" fill="#0c0704" />
    </g>
  ),
  dune: () => (
    <g>
      <rect width="100" height="120" fill="#1f2d66" />
      <rect y="30" width="100" height="30" fill="#7a5aa0" />
      <rect y="50" width="100" height="25" fill="#f0a24a" />
      <circle cx="74" cy="48" r="9" fill="#ffe9b4" />
      <circle cx="22" cy="24" r="4" fill="#cfd8ff" opacity=".8" />
      <path d="M0 80 Q30 62 60 78 Q82 66 100 76 V120 H0Z" fill="#c8782c" />
      <path d="M0 98 Q36 80 70 96 Q88 88 100 94 V120 H0Z" fill="#8a4a1c" />
      <path d="M0 98 Q36 80 70 96" stroke="#ffd8a0" strokeOpacity=".5" fill="none" />
    </g>
  ),
  giedi: () => (
    <g>
      <rect width="100" height="120" fill="#0d1210" />
      <rect y="20" width="100" height="60" fill="#31402f" opacity=".5" />
      {range(7).map((i) => (
        <rect key={i} x={i * 16 - 4} y={30 + (i % 3) * 12} width="9" height={90} fill="#0a0e0c" />
      ))}
      <circle cx="50" cy="40" r="26" fill="#a8ff6a" opacity=".1" />
      <path d="M0 108 H100 V120 H0Z" fill="#050806" />
    </g>
  ),
  field: () => (
    <g>
      <rect width="100" height="120" fill="#86b3dc" />
      <ellipse cx="26" cy="22" rx="20" ry="7" fill="#fff" opacity=".85" />
      <ellipse cx="68" cy="34" rx="26" ry="6" fill="#fff" opacity=".7" />
      <rect y="62" width="100" height="58" fill="#c9a22c" />
      {range(9).map((i) => (
        <path key={i} d={`M0 ${64 + i * 7} Q50 ${60 + i * 8} 100 ${64 + i * 7}`} stroke={i % 2 ? '#8d6f14' : '#e6c453'} strokeWidth="3" fill="none" />
      ))}
      <rect y="60" width="100" height="3" fill="#3f5a1e" />
    </g>
  ),
  empire: () => (
    <g>
      <rect width="100" height="120" fill="#242106" />
      {range(9).map((i) => (
        <circle key={i} cx="50" cy="52" r={8 + i * 8} fill="none" stroke={i % 2 ? '#c9c43a' : '#5a2c78'} strokeWidth="3.5" opacity=".55" />
      ))}
      {range(8).map((i) => (
        <g key={i}>
          <rect x="2" y={6 + i * 15} width="5" height="8" fill="#000" opacity=".8" />
          <rect x="93" y={6 + i * 15} width="5" height="8" fill="#000" opacity=".8" />
        </g>
      ))}
      <rect y="100" width="100" height="20" fill="#0a0903" opacity=".7" />
    </g>
  ),
  roadhouse: () => (
    <g>
      <rect width="100" height="120" fill="#0b1226" />
      <path d="M0 0 H100 V16 Q88 28 76 16 Q64 28 50 16 Q36 28 24 16 Q12 28 0 16Z" fill="#9c1420" />
      <path d="M0 16 Q12 28 24 16 Q36 28 50 16 Q64 28 76 16 Q88 28 100 16" stroke="#000" strokeOpacity=".4" fill="none" />
      <path d="M20 22 L50 100 L80 22" fill="#8fb5ff" opacity=".1" />
      <rect y="96" width="100" height="24" fill="#2a1409" />
      {range(10).map((i) => (
        <rect key={i} x={i * 10} y="96" width="1" height="24" fill="#000" opacity=".5" />
      ))}
      <path d="M8 36 H30" stroke="#ff4fa8" strokeWidth="2" opacity=".8" />
      <path d="M72 40 H92" stroke="#2fd0d6" strokeWidth="2" opacity=".8" />
    </g>
  ),
};

export function Scene({ k }: { k: SceneKind }) {
  return <>{scenes[k]()}</>;
}
