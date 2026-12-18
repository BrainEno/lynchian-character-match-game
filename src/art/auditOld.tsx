// 审核对比专用：被重设计前的旧版卡面（原样保留，仅供「新旧对照」画廊展示，不参与对局渲染）。
import { INK, S, Eyes, Neck, type Art } from './kit';

export const oldArt: Record<string, Art> = {
  // 旧·独臂人：深色鸭舌帽 + 抽象刺青（错误：原作不戴帽，刺青应为 MOM / FIRE WALK WITH ME）
  mike: () => (
    <g>
      <path d="M14 121 Q14 86 36 80 L64 80 Q80 84 86 100 L88 121Z" fill="#5a4a32" {...S} />
      <path d="M64 82 Q82 90 80 114 Q74 118 70 112 Q74 98 62 94Z" fill="#5a4a32" {...S} />
      <circle cx="74" cy="112" r="2.2" fill="#cfa43a" stroke={INK} strokeWidth=".8" />
      <path d="M36 80 L50 98 L64 80" fill="#d8d2c0" {...S} />
      <Neck fill="#bf9a80" y={63} h={18} />
      <g transform="rotate(-24 22 90)">
        <rect x="14" y="40" width="14" height="52" rx="6" fill="#5a4a32" {...S} />
        <rect x="14" y="26" width="14" height="18" rx="5" fill="#c9a38a" {...S} />
        <path d="M17 31 h8 M17 35 l4 -3 l4 3 M21 29 v12" stroke="#a31d1d" strokeWidth="1.2" fill="none" />
      </g>
      <path d="M35 46 Q35 26 50 26 Q65 26 65 46 Q65 67 50 71 Q35 67 35 46Z" fill="#d1ad94" {...S} />
      <path d="M32 40 Q32 18 52 18 Q70 20 68 40 L66 34 Q50 28 34 34Z" fill="#383838" {...S} />
      <path d="M32 36 H72 Q76 38 72 40 H34Z" fill="#2a2a2a" {...S} />
      <Eyes y={47} dx={7.5} rx={3} ry={1.8} pr={1.2} />
      <path d="M38 62 Q44 70 50 68 Q58 70 62 62 Q56 64 50 63 Q44 64 38 62Z" fill="#a8a29a" opacity=".85" stroke={INK} strokeWidth=".8" />
      <path d="M44 58 Q50 56 56 58" stroke="#6a3a30" strokeWidth="1.4" fill="none" />
      <path d="M40 50 L38 54 M60 50 L62 54" stroke="#8a6a58" />
    </g>
  ),

  // 旧·伐木工：宽檐帽 + 灰条纹脸（错误：原作无帽、整脸涂满煤灰）
  woodsman: () => (
    <g>
      <path d="M8 121 Q10 82 34 76 L66 76 Q90 82 92 121Z" fill="#090909" {...S} />
      <path d="M50 76 V121" stroke="#333" />
      <path d="M36 78 L50 94 L64 78" fill="#d2cfc6" {...S} />
      <path d="M33 46 Q33 28 50 28 Q67 28 67 46 Q67 68 50 72 Q33 68 33 46Z" fill="#1a1a1a" {...S} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${34 + i * 5} ${56 + (i % 2) * 4} q2 8 -1 14`} stroke="#4a4a4a" strokeWidth="1" fill="none" />
      ))}
      <path d="M24 34 Q50 26 76 34 L76 38 Q50 32 24 38Z" fill="#050505" {...S} />
      <path d="M32 36 Q32 12 50 10 Q68 12 68 36Z" fill="#050505" {...S} />
      <path d="M32 31 H68" stroke="#555" strokeWidth="1.4" />
      <ellipse cx="42" cy="46" rx="3.2" ry="3.8" fill="#e8e6dc" />
      <ellipse cx="58" cy="46" rx="3.2" ry="3.8" fill="#e8e6dc" />
      <circle cx="42" cy="47" r="1" fill="#000" />
      <circle cx="58" cy="47" r="1" fill="#000" />
      <ellipse cx="50" cy="62" rx="4" ry="5" fill="#000" stroke="#666" strokeWidth=".8" />
      <g transform="translate(66 88) rotate(-8)">
        <rect width="26" height="18" rx="2" fill="#6a5a48" {...S} />
        <circle cx="8" cy="9" r="5" fill="#222" stroke="#aaa" />
        <path d="M16 5 H23 M16 9 H23 M16 13 H23" stroke="#ddd" />
        <path d="M18 -2 L26 -22" stroke="#aaa" strokeWidth="1.4" />
      </g>
      <path d="M72 78 l4 -6 l3 4 l5 -8 M80 84 l4 -4 l3 5" stroke="#9fffb0" strokeWidth="1.6" fill="none" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={6 + i * 14} y={4 + ((i * 7) % 9)} width="8" height="1.4" fill="#fff" opacity=".25" />
      ))}
    </g>
  ),

  // 旧·实验体：会说话的枯树（错误：原作是核爆虚空中的苍白人形）
  experiment: () => (
    <g>
      <path d="M0 108 Q50 98 100 108 V121 H0Z" fill="#0d0a14" />
      <path d="M38 121 Q40 92 36 74 Q30 54 40 40 Q36 24 44 8 L56 8 Q64 26 60 40 Q70 56 62 74 Q60 92 64 121Z" fill="#3b2a3d" {...S} />
      <path d="M44 20 Q42 60 46 110 M52 14 Q54 60 54 112 M58 30 Q62 70 60 112" stroke="#1a111c" strokeWidth="1.4" fill="none" />
      <path d="M38 52 Q18 44 14 24 M40 60 Q20 66 10 80 M62 50 Q80 40 88 20 M62 66 Q84 70 92 88 M56 10 Q66 0 78 4 M44 12 Q34 2 22 6" stroke="#3b2a3d" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M38 52 Q18 44 14 24 M62 50 Q80 40 88 20" stroke="#6a4a6e" strokeWidth="1.2" fill="none" />
      <ellipse cx="50" cy="56" rx="9" ry="13" fill="#05020a" {...S} />
      <path d="M43 50 l3 4 l3 -4 l3 4 l3 -4 M43 66 l3 -4 l3 4 l3 -4 l3 4" fill="none" stroke="#e8d8f0" strokeWidth="1.2" />
      <path d="M50 66 Q50 80 46 90 Q44 98 50 100" stroke="#d8b0ff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      <ellipse cx="44" cy="38" rx="3" ry="2" fill="#ffb02a" stroke={INK} strokeWidth=".8" />
      <ellipse cx="56" cy="38" rx="3" ry="2" fill="#ffb02a" stroke={INK} strokeWidth=".8" />
      {[[16, 24], [88, 20], [10, 80], [92, 88]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.4" fill="#ff8a2a" opacity=".85" />
      ))}
    </g>
  ),
};
