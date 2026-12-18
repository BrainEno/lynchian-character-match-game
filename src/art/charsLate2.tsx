import { INK, S, Eyes, Bust, Neck, spikeD, type Art } from './kit';

export const late2: Record<string, Art> = {
  /* ---------------- 沙丘 ---------------- */
  // 保罗：蓝中蓝的眼睛与蒸馏服
  paul: () => (
    <g>
      <path d="M12 121 Q12 84 34 78 H66 Q88 84 88 121Z" fill="#3a3a38" {...S} />
      <path d="M24 100 H76 M28 110 H72 M40 82 V121 M60 82 V121" stroke="#8a8a7a" strokeOpacity=".5" />
      <path d="M44 74 Q36 80 40 96 M56 74 Q64 80 60 96" stroke="#9a9a8a" strokeWidth="2" fill="none" />
      <Neck fill="#c8a88a" y={64} h={16} />
      <path d="M34 48 Q34 26 50 26 Q66 26 66 48 Q66 68 50 72 Q34 68 34 48Z" fill="#dcb898" {...S} />
      <path d="M31 48 Q26 14 50 12 Q76 14 69 48 Q66 30 56 28 Q44 26 36 34 Q32 40 31 48Z" fill="#3a2a22" {...S} />
      <path d="M32 40 Q40 36 50 38 Q60 36 68 40 L68 52 Q60 56 50 52 Q40 56 32 52Z" fill="#3a3a38" opacity=".95" stroke={INK} />
      <ellipse cx="42" cy="45" rx="4.6" ry="3.4" fill="#1a4ad8" stroke={INK} />
      <ellipse cx="58" cy="45" rx="4.6" ry="3.4" fill="#1a4ad8" stroke={INK} />
      <circle cx="41" cy="44" r="1.2" fill="#d8ecff" />
      <circle cx="57" cy="44" r="1.2" fill="#d8ecff" />
      <path d="M34 62 Q50 76 66 62 L66 72 Q50 82 34 72Z" fill="#4a4a46" {...S} />
      <path d="M44 66 Q40 80 44 92 M56 66 Q60 80 56 92" stroke="#aab" strokeWidth="1.6" fill="none" />
      <path d="M48 70 H52" stroke={INK} />
      <g transform="translate(70 80) rotate(20)">
        <path d="M0 0 Q6 -4 8 2 L6 28 Q4 32 2 28Z" fill="#f4efe0" {...S} />
        <path d="M2 4 L5 26" stroke="#bbb" />
        <rect x="-2" y="26" width="12" height="4" fill="#6a4a1a" stroke={INK} />
      </g>
    </g>
  ),

  // 哈肯能男爵：漂浮的脓疮与心脏塞
  baron: () => (
    <g>
      <ellipse cx="50" cy="110" rx="34" ry="5" fill="#a8ff6a" opacity=".12" />
      <path d="M6 121 Q4 82 28 74 H72 Q96 82 94 121Z" fill="#5a5a50" {...S} />
      <path d="M20 100 Q50 90 80 100" stroke="#2a2a22" strokeWidth="1.6" fill="none" />
      <circle cx="54" cy="96" r="6" fill="#aab" {...S} />
      <path d="M54 90 V84 M54 102 V108" stroke="#c9a23a" strokeWidth="3" />
      <circle cx="54" cy="96" r="2" fill="#a31d1d" />
      <path d="M22 44 Q18 20 40 16 Q50 12 60 16 Q82 20 78 44 Q80 70 58 78 Q50 82 42 78 Q20 70 22 44Z" fill="#a8b49a" {...S} />
      <path d="M50 16 Q82 20 78 44 Q80 70 58 78 Q50 82 50 82Z" fill="#000" opacity=".22" />
      {[[28, 34, 5], [72, 30, 4], [66, 62, 6], [32, 62, 5], [50, 24, 3.4], [76, 52, 3.6], [24, 50, 3]].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#d6c88a" stroke="#6a5a2a" strokeWidth="1" />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" opacity=".8" />
          <path d={`M${x + r} ${y} q4 4 2 8`} stroke="#c8a030" strokeWidth="1.2" fill="none" />
        </g>
      ))}
      <path d="M30 40 L44 44 M70 40 L56 44" stroke={INK} strokeWidth="3" />
      <ellipse cx="40" cy="46" rx="4.2" ry="2.4" fill="#f2e8c8" stroke={INK} />
      <ellipse cx="60" cy="46" rx="4.2" ry="2.4" fill="#f2e8c8" stroke={INK} />
      <circle cx="40" cy="46" r="1.2" fill="#a01010" />
      <circle cx="60" cy="46" r="1.2" fill="#a01010" />
      <path d="M50 46 Q46 58 52 60" stroke="#6a7a5a" strokeWidth="2" fill="none" />
      <path d="M36 64 Q50 78 64 64 Q50 70 36 64Z" fill="#3a0a10" {...S} />
      <path d="M40 66 l2 4 l2 -4 M54 67 l2 4 l2 -5" fill="#e8e0b0" stroke={INK} strokeWidth=".6" />
      <path d="M22 62 Q26 80 42 80" stroke="#8a967a" strokeWidth="4" fill="none" />
    </g>
  ),

  // 菲得·劳萨：金属内衣与刀
  feyd: () => (
    <g>
      <Bust fill="#8a1e1e" w={38} y={80} />
      {/* 角斗场：裸露涂油的上身 */}
      <path d="M34 82 H66 V121 H34Z" fill="#c9a086" {...S} />
      <path d="M40 84 Q50 90 60 84 M50 88 V103 M42 96 H58 M44 101 H56" stroke="#a87a5e" strokeWidth="1.3" fill="none" />
      <path d="M38 85 Q42 89 45 85" stroke="#f2e4d6" strokeWidth="1.6" fill="none" opacity=".75" />
      {/* 翼形黑色护裆 */}
      <path d="M50 105 Q40 107 33 116 Q44 113 50 111 Q56 113 67 116 Q60 107 50 105Z" fill="#141416" {...S} />
      <path d="M50 111 V121" stroke="#141416" strokeWidth="5" />
      <path d="M26 86 Q18 96 24 110 M74 86 Q82 96 76 110" stroke="#c29a80" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Neck fill="#c0b0a8" y={62} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#d8c4b6" {...S} />
      <path d="M50 26 Q66 26 66 46 Q66 68 50 72Z" fill="#a01010" opacity=".3" />
      <path d="M32 44 Q26 14 50 8 Q74 14 68 44 Q64 26 52 26 Q38 26 32 44Z" fill="#ff7d1a" {...S} />
      <path d="M34 20 L28 10 M42 14 L40 2 M54 12 L58 0 M64 18 L72 8" stroke="#ff7d1a" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 40 L47 43 M64 40 L53 43" stroke="#b85a10" strokeWidth="2" />
      <Eyes y={46} dx={8} rx={3} ry={1.8} pr={1.3} fill="#f6f2e6" />
      <path d="M40 60 Q50 64 60 58" stroke="#6a2a30" strokeWidth="2" fill="none" />
      <path d="M62 52 L64 60 M60 54 L62 62" stroke="#4a2a2a" strokeWidth="1.4" />
      <path d="M36 56 v6 M38 54 v8" stroke="#4a3a3a" strokeWidth=".8" />
      <g transform="translate(72 70) rotate(26)">
        <path d="M0 0 L5 -4 L10 0 L7 36 H3Z" fill="#cfd4d8" {...S} />
        <path d="M5 -2 V32" stroke="#fff" strokeOpacity=".6" />
        <rect x="-3" y="34" width="16" height="4" fill="#1a1a1a" {...S} />
      </g>
    </g>
  ),

  // 杰西卡夫人：发髻与「声音」同心圆
  jessica: () => (
    <g>
      {[44, 36, 28, 20].map((r, i) => (
        <circle key={r} cx="50" cy="58" r={r} fill="none" stroke="#8fe0a8" strokeWidth="1.6" opacity={0.5 - i * 0.08} strokeDasharray={i % 2 ? '4 3' : '0'} />
      ))}
      <path d="M10 121 Q12 86 34 80 H66 Q88 86 90 121Z" fill="#1f5a48" {...S} />
      <path d="M36 80 Q50 100 64 80" fill="#d4b24a" opacity=".85" stroke={INK} strokeWidth="1.2" />
      <path d="M24 104 Q50 90 76 104" stroke="#d4b24a" strokeWidth="1.6" fill="none" />
      <Neck fill="#e8cdb8" y={62} />
      <circle cx="50" cy="12" r="10" fill="#6a2a1a" {...S} />
      <path d="M44 6 Q50 0 56 6 M42 14 Q50 22 58 14" stroke="#c8602a" strokeWidth="1.4" fill="none" />
      <path d="M36 12 Q50 2 64 12" stroke="#d4b24a" strokeWidth="2" fill="none" />
      <path d="M35 46 Q35 22 50 22 Q65 22 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#f0d8c4" {...S} />
      <path d="M33 46 Q32 20 50 18 Q68 20 67 46 Q64 30 50 30 Q36 30 33 46Z" fill="#6a2a1a" {...S} />
      <path d="M38 42 Q42 38 47 41 M62 42 Q58 38 53 41" stroke="#3a1a10" strokeWidth="1.4" fill="none" />
      <path d="M37 46 Q42 43 47 46 Q42 50 37 46Z M63 46 Q58 43 53 46 Q58 50 63 46Z" fill="#fff" stroke={INK} />
      <circle cx="42" cy="46" r="1.6" fill="#3a8a5a" />
      <circle cx="58" cy="46" r="1.6" fill="#3a8a5a" />
      <path d="M43 60 Q50 63 57 60 Q50 58 43 60Z" fill="#b8284a" {...S} />
    </g>
  ),

  // 公会领航员：罐中的胎儿状生物
  navigator: () => (
    <g>
      <rect x="10" y="4" width="80" height="112" rx="10" fill="#a84a10" fillOpacity=".5" {...S} />
      <rect x="14" y="8" width="72" height="104" rx="8" fill="#e8841a" fillOpacity=".5" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={20 + ((i * 29) % 60)} cy={14 + ((i * 17) % 92)} r={1.2 + (i % 3)} fill="#ffd27a" opacity=".5" />
      ))}
      <path d="M24 80 Q14 50 32 32 Q50 14 70 32 Q88 52 76 82 Q60 108 42 100 Q28 94 24 80Z" fill="#c8a870" {...S} />
      <path d="M50 14 Q80 24 76 60" stroke="#fff" strokeOpacity=".3" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M30 40 Q26 60 32 78 M44 24 Q36 50 40 90" stroke="#8a6a3a" fill="none" />
      <ellipse cx="40" cy="56" rx="4" ry="5" fill="#1a1008" />
      <ellipse cx="62" cy="56" rx="4" ry="5" fill="#1a1008" />
      <circle cx="39" cy="54" r="1.2" fill="#fff" />
      <circle cx="61" cy="54" r="1.2" fill="#fff" />
      <path d="M44 74 Q51 82 58 74 Q51 78 44 74Z" fill="#3a1a10" {...S} />
      <path d="M52 62 Q50 68 53 70" stroke="#8a6a3a" fill="none" />
      <path d="M22 66 Q10 70 14 82 M78 66 Q92 70 86 84" stroke="#c8a870" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M36 92 Q42 108 54 104 Q62 100 64 92" stroke="#c8a870" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M44 74 Q36 78 32 74 M58 74 Q66 78 70 74" stroke="#6a4a2a" strokeWidth="1" fill="none" />
    </g>
  ),

  // 莫希雅姆：高姆刺与痛苦之盒
  mohiam: () => (
    <g>
      <path d="M8 121 Q10 82 32 74 H68 Q90 82 92 121Z" fill="#0a0a0c" {...S} />
      <path d="M32 74 Q50 100 68 74" fill="#2a2a30" />
      <Neck fill="#8a7a6a" y={62} />
      <path d="M28 52 Q22 12 50 10 Q78 12 72 52 L72 80 H28Z" fill="#0a0a0c" {...S} />
      <path d="M36 46 Q36 26 50 26 Q64 26 64 46 Q64 66 50 72 Q36 66 36 46Z" fill="#b8a690" {...S} />
      <path d="M38 36 Q50 28 62 36" stroke="#7a6a5a" fill="none" />
      <path d="M38 40 H62 M40 62 q10 4 20 0 M42 66 q8 3 16 0" stroke="#7a6a5a" strokeWidth=".8" fill="none" />
      <path d="M39 44 Q43 41 47 44 M53 44 Q57 41 61 44" stroke={INK} strokeWidth="1.6" fill="none" />
      <circle cx="43" cy="46" r="1.5" fill="#fff" stroke={INK} strokeWidth=".6" />
      <circle cx="57" cy="46" r="1.5" fill="#fff" stroke={INK} strokeWidth=".6" />
      <path d="M44 61 Q50 59 56 61" stroke="#4a2a24" strokeWidth="1.4" fill="none" />
      <path d="M6 94 L44 70" stroke="#d8d8d8" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="46" cy="69" r="2" fill="#a31d1d" />
      <g transform="translate(60 92)">
        <rect width="34" height="26" fill="#5a3a1a" {...S} />
        <path d="M0 0 L8 -8 H40 L34 0Z" fill="#7a5226" {...S} />
        <path d="M34 0 L40 -8 V18 L34 26Z" fill="#3a2410" {...S} />
        <circle cx="17" cy="13" r="6" fill="#050505" stroke="#c9a23a" strokeWidth="1.6" />
        <path d="M14 10 q3 -2 6 0" stroke="#c9a23a" fill="none" />
      </g>
    </g>
  ),

  // 沙虫：太古的巨口
  sandworm: () => (
    <g>
      <circle cx="50" cy="60" r="46" fill="#7a4a1c" {...S} />
      {[44, 38, 32].map((r, i) => (
        <circle key={r} cx="50" cy="60" r={r} fill="none" stroke="#3a1a08" strokeWidth="3" opacity={0.7 - i * 0.1} strokeDasharray="6 3" />
      ))}
      <circle cx="50" cy="60" r="28" fill="#2a0a08" {...S} />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const x1 = 50 + Math.cos(a) * 28;
        const y1 = 60 + Math.sin(a) * 28;
        const x2 = 50 + Math.cos(a + 0.12) * 28;
        const y2 = 60 + Math.sin(a + 0.12) * 28;
        const x3 = 50 + Math.cos(a + 0.06) * 14;
        const y3 = 60 + Math.sin(a + 0.06) * 14;
        return <path key={i} d={`M${x1} ${y1} L${x3} ${y3} L${x2} ${y2}Z`} fill="#f4ecd0" stroke={INK} strokeWidth=".6" />;
      })}
      <circle cx="50" cy="60" r="11" fill="#6a1a10" />
      <circle cx="50" cy="60" r="6" fill="#050202" />
      <circle cx="50" cy="60" r="2" fill="#ff7a2a" />
      <path d="M12 30 L20 38 M84 22 L76 32 M88 78 L78 72 M14 88 L24 80" stroke="#e8a24a" strokeWidth="2" opacity=".6" />
    </g>
  ),

  /* ---------------- 史崔特先生的故事 ---------------- */
  // 阿尔文：割草机上的老人
  alvin: () => (
    <g>
      <rect x="6" y="86" width="88" height="22" rx="4" fill="#2f8a3a" {...S} />
      <rect x="10" y="90" width="80" height="6" fill="#ffd23a" />
      <circle cx="22" cy="108" r="11" fill="#1a1a1a" {...S} />
      <circle cx="22" cy="108" r="4" fill="#6a6a6a" />
      <circle cx="78" cy="108" r="11" fill="#1a1a1a" {...S} />
      <circle cx="78" cy="108" r="4" fill="#6a6a6a" />
      <path d="M34 88 Q34 76 50 74 Q66 76 66 88Z" fill="#2a3a5a" {...S} />
      <path d="M38 76 L36 86 M62 76 L64 86" stroke="#a31d1d" strokeWidth="3" />
      <path d="M36 76 L50 84 L64 76 L56 72 L50 78 L44 72Z" fill="#d8d0b8" {...S} />
      <Neck fill="#d0a888" y={58} h={16} />
      <path d="M36 44 Q36 28 50 28 Q64 28 64 44 Q64 62 50 66 Q36 62 36 44Z" fill="#dcb494" {...S} />
      <path d="M36 54 Q40 66 50 66 Q60 66 64 54 Q58 60 50 58 Q42 60 36 54Z" fill="#e8e4dc" {...S} />
      <circle cx="43" cy="46" r="5.6" fill="#cde5e6" fillOpacity=".35" stroke={INK} strokeWidth="1.6" />
      <circle cx="57" cy="46" r="5.6" fill="#cde5e6" fillOpacity=".35" stroke={INK} strokeWidth="1.6" />
      <path d="M48.6 46 H51.4" stroke={INK} strokeWidth="1.6" />
      <circle cx="43" cy="46.4" r="1.4" fill={INK} />
      <circle cx="57" cy="46.4" r="1.4" fill={INK} />
      <path d="M44 58 Q50 61 56 58" stroke="#6a3a30" strokeWidth="1.2" fill="none" />
      <path d="M30 34 Q32 20 50 20 Q68 20 70 34 L72 38 H28Z" fill="#c9302a" {...S} />
      <path d="M28 36 Q50 40 72 36 L74 40 Q50 44 26 40Z" fill="#7a1a14" {...S} />
      <path d="M78 96 L88 62" stroke="#6a4a22" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M88 62 q4 -4 8 0" stroke="#6a4a22" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </g>
  ),

  // 罗斯：鸟屋与笨拙的微笑
  rose: () => (
    <g>
      <Bust fill="#7aa8c0" w={34} y={80} />
      <path d="M40 82 Q50 90 60 82" fill="#f0ece0" {...S} />
      <Neck fill="#e8c8ae" y={62} />
      <circle cx="50" cy="16" r="9" fill="#9a7a5a" {...S} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 66 50 70 Q33 66 33 46Z" fill="#f0d2b6" {...S} />
      <path d="M32 46 Q30 18 50 18 Q70 18 68 46 Q64 30 50 30 Q36 30 32 46Z" fill="#9a7a5a" {...S} />
      <path d="M38 42 Q42 39 47 42 M53 42 Q58 39 62 42" stroke="#5a4a30" strokeWidth="1.4" fill="none" />
      <Eyes y={47} dx={8} rx={3} ry={2.6} pr={1.5} px={-1} />
      <path d="M42 60 Q47 56 50 58 Q54 56 59 61" stroke="#c0394a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M44 62 Q51 68 58 61" stroke="#8a4a40" strokeWidth="1" fill="none" />
      <g transform="translate(58 82)">
        <path d="M0 14 V32 H30 V14Z" fill="#d8b46a" {...S} />
        <path d="M-4 14 L15 -4 L34 14Z" fill="#a8452a" {...S} />
        <ellipse cx="15" cy="22" rx="5" ry="6" fill="#2a1a10" />
        <rect x="12" y="30" width="6" height="3" fill="#6a4a22" />
        <path d="M2 18 H8 M24 18 H28" stroke="#8a6a2a" />
      </g>
      <path d="M26 100 l8 -4 l-2 8Z" fill="#4a8ac8" stroke={INK} strokeWidth="1" />
    </g>
  ),

  /* ---------------- 内陆帝国 ---------------- */
  // 妮基：双重曝光的两张脸
  nikki: () => (
    <g>
      <circle cx="50" cy="48" r="42" fill="#1a1a0a" {...S} />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={50 + Math.cos(i * 0.5236) * 32} cy={48 + Math.sin(i * 0.5236) * 32} r="4" fill="#0a0a05" stroke="#8a8a30" />
      ))}
      <Bust fill="#5a1a3a" w={36} y={82} />
      <g opacity=".6" transform="translate(-9 3)">
        <path d="M34 46 Q34 24 50 24 Q66 24 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#e8d2b8" {...S} />
        <path d="M30 56 Q22 14 50 12 Q78 14 70 56 Q70 32 50 28 Q34 30 30 56Z" fill="#e8c44a" {...S} />
        <path d="M40 46 Q43 44 46 46 M54 46 Q57 44 60 46" stroke={INK} strokeWidth="1.8" fill="none" />
        <path d="M44 60 Q50 63 56 60" stroke="#c0394a" strokeWidth="2" fill="none" />
      </g>
      <Neck fill="#d8c4aa" y={64} h={16} />
      <path d="M34 46 Q34 24 50 24 Q66 24 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f0dcc4" fillOpacity=".92" {...S} />
      <path d="M32 54 Q26 12 52 10 Q78 14 70 54 Q68 30 52 28 Q36 30 32 54Z" fill="#5a2a1a" fillOpacity=".95" {...S} />
      <Eyes y={46} dx={8} rx={3.4} ry={2.8} pr={1.5} />
      <path d="M38 41 Q42 38 47 41 M53 41 Q58 38 62 41" stroke={INK} strokeWidth="1.6" fill="none" />
      <path d="M42 59 Q46 56 50 58 Q54 56 58 59 Q50 66 42 59Z" fill="#a8102a" {...S} />
      <path d="M40 50 q-2 8 1 14" stroke="#111" strokeWidth="2" fill="none" opacity=".6" />
      {/* 螺丝刀：贯穿内陆帝国两个世界的凶器（原作里 Laura Dern 手持的标志性道具） */}
      <g transform="translate(70 86) rotate(-30)">
        <path d="M1 0 H4 L4.7 5 H0.3Z" fill="#c8ccd2" {...S} />
        <rect x="1.4" y="5" width="2.2" height="13" fill="#aab0b8" stroke={INK} strokeWidth=".8" />
        <path d="M0 18 H6 L7 25 Q6 30.5 3 30.5 Q0 30.5 -1 25 Z" fill="#c8342a" {...S} />
        <path d="M1.6 20.5 V28 M4.4 20.5 V28" stroke="#8a1a14" strokeWidth=".8" />
      </g>
    </g>
  ),

  // 迷失的女孩：电视光里的泪眼
  lostgirl: () => (
    <g>
      <rect width="100" height="121" fill="#06060a" />
      <path d="M14 16 H86 V70 H14Z" fill="#0c1428" {...S} />
      <rect x="18" y="20" width="64" height="46" fill="#3a5a8a" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={18} y={20 + i * 3.4} width="64" height="1" fill="#fff" opacity={0.06 + (i % 3) * 0.05} />
      ))}
      <g>
        <path d="M30 56 L30 36 Q30 30 34 36 L36 56Z" fill="#e8e8e0" />
        <path d="M44 56 L44 34 Q44 28 48 34 L50 56Z" fill="#cfcfc8" />
        <circle cx="33" cy="45" r=".8" fill={INK} />
        <circle cx="47" cy="43" r=".8" fill={INK} />
        <path d="M60 58 Q62 44 66 58Z" fill="#e8e8e0" />
      </g>
      <path d="M0 121 Q6 82 28 78 L72 78 Q94 82 100 121Z" fill="#8a6a8a" fillOpacity=".7" {...S} />
      <path d="M28 82 Q38 90 50 84 Q62 90 72 82" fill="#d8d0e0" opacity=".4" />
      <path d="M26 72 Q16 40 32 28 L68 28 Q84 40 74 72Z" fill="#1a1a1a" opacity="0" />
      <Neck fill="#9aa8b8" y={72} h={10} />
      <path d="M34 90 Q34 76 50 76 Q66 76 66 90 Q66 108 50 112 Q34 108 34 90Z" fill="#a8b6c6" {...S} />
      <path d="M30 100 Q24 70 50 68 Q76 70 70 100 Q68 84 62 82 Q50 78 38 82 Q32 86 30 100Z" fill="#3a2a22" {...S} />
      <path d="M38 91 Q42 88 46 91 M54 91 Q58 88 62 91" stroke={INK} strokeWidth="1.4" fill="none" />
      <circle cx="42" cy="93" r="1.6" fill="#2a4a6a" />
      <circle cx="58" cy="93" r="1.6" fill="#2a4a6a" />
      <path d="M40 96 Q38 104 40 110 M60 96 Q62 104 60 110" stroke="#9ad4ff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M44 104 Q50 101 56 104" stroke="#5a2a30" strokeWidth="1.4" fill="none" />
    </g>
  ),

  // 幻影：灯泡口中的红光
  phantom: () => (
    <g>
      <rect width="100" height="121" fill="#14040a" opacity=".6" />
      <circle cx="50" cy="60" r="46" fill="#ff2a2a" opacity=".16" />
      <Bust fill="#0e0a0c" w={40} y={80} />
      <path d="M40 80 L50 98 L60 80Z" fill="#d8d0c0" {...S} />
      <Neck fill="#b8a090" y={64} h={16} />
      <path d="M32 46 Q30 22 50 22 Q70 22 68 46 Q70 70 50 76 Q30 70 32 46Z" fill="#c8b09a" {...S} />
      <path d="M50 22 Q70 22 68 46 Q70 70 50 76Z" fill="#6a0a0a" opacity=".5" />
      <path d="M32 36 Q36 18 50 18 Q64 18 68 36 Q58 26 50 28 Q42 26 32 36Z" fill="#14100e" {...S} />
      <path d="M34 42 L48 46 M66 42 L52 46" stroke={INK} strokeWidth="3.2" />
      <ellipse cx="42" cy="48" rx="3.6" ry="2" fill="#f2e8d0" stroke={INK} />
      <ellipse cx="58" cy="48" rx="3.6" ry="2" fill="#f2e8d0" stroke={INK} />
      <circle cx="42" cy="48" r="1.2" fill="#d00" />
      <circle cx="58" cy="48" r="1.2" fill="#d00" />
      <path d="M50 50 Q46 60 52 62" stroke="#8a7060" fill="none" />
      <path d="M36 62 Q50 82 64 62 Q50 66 36 62Z" fill="#2a0508" {...S} />
      <circle cx="50" cy="68" r="8" fill="#ff5a3a" opacity=".85" stroke="#ffd0a0" strokeWidth="1.2" />
      <circle cx="50" cy="68" r="4" fill="#fff0c0" />
      <path d="M44 62 l2 4 l2 -4 M54 62 l2 4 l2 -4" fill="#e8e0b0" stroke={INK} strokeWidth=".5" />
      <path d="M20 40 l-6 -2 M82 40 l6 -2 M18 60 l-8 2 M82 60 l8 2" stroke="#ff5a3a" strokeWidth="1.6" opacity=".7" />
    </g>
  ),

  // 兔子：西装革履的兔头客厅
  rabbit: () => (
    <g>
      <rect width="100" height="121" fill="#2a2406" opacity=".5" />
      <circle cx="82" cy="24" r="12" fill="#f0e8c0" {...S} />
      <path d="M82 24 V16 M82 24 L88 28" stroke={INK} strokeWidth="1.4" />
      <path d="M20 121 Q20 84 38 80 H62 Q80 84 80 121Z" fill="#5a1a2a" {...S} />
      <path d="M40 80 L50 100 L60 80Z" fill="#e8e0d0" {...S} />
      <path d="M47 84 H53 L54 104 L50 108 L46 104Z" fill="#c9a23a" {...S} />
      <path d="M38 36 Q26 8 34 -4 Q44 0 46 30Z" fill="#9a8a78" {...S} />
      <path d="M62 36 Q76 10 68 -4 Q58 0 54 30Z" fill="#9a8a78" {...S} />
      <path d="M38 28 Q32 8 36 0 Q40 6 42 28Z M62 28 Q68 8 64 0 Q60 6 58 28Z" fill="#e8a8b0" opacity=".7" />
      <path d="M32 50 Q30 28 50 28 Q70 28 68 50 Q68 70 50 76 Q32 70 32 50Z" fill="#a89888" {...S} />
      <path d="M50 28 Q70 28 68 50 Q68 70 50 76Z" fill="#000" opacity=".25" />
      <circle cx="41" cy="46" r="5.4" fill="#050505" />
      <circle cx="59" cy="46" r="5.4" fill="#050505" />
      <circle cx="39.6" cy="44.4" r="1.6" fill="#fff" />
      <circle cx="57.6" cy="44.4" r="1.6" fill="#fff" />
      <path d="M36 38 Q40 40 46 40 M64 38 Q60 40 54 40" stroke="#4a3a2a" strokeWidth="1.6" fill="none" />
      <path d="M46 56 Q50 54 54 56 Q52 60 50 60 Q48 60 46 56Z" fill="#e88a9a" {...S} />
      <path d="M50 60 V64 M50 64 Q44 68 40 64 M50 64 Q56 68 60 64" stroke={INK} strokeWidth="1.2" fill="none" />
      <path d="M34 56 H20 M34 60 H22 M66 56 H80 M66 60 H78" stroke="#e8e0d0" strokeWidth="1" />
      <path d="M44 66 h12 v4 h-12Z" fill="#fff" stroke={INK} strokeWidth=".8" />
      <path d="M48 66 v4 M52 66 v4" stroke={INK} strokeWidth=".6" />
      <Neck fill="#9a8a78" y={72} h={8} />
      {[[10, 80], [90, 70]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l3 -3 M${x} ${y} l0 -5 M${x} ${y} l-3 -3`} stroke="#fff6a0" strokeWidth="1.2" />
      ))}
      <path d="M0 8 H100" stroke="#fff" strokeOpacity=".1" />
      <path d="M12 106 Q16 96 8 90" stroke="#e8e8e8" strokeWidth="0" />
    </g>
  ),
};
// 防止未使用的导入在严格模式下报错
void spikeD;
