import { INK, S, Eyes, Bust, Neck, spikeD, type Art } from './kit';

export const mid: Record<string, Art> = {
  /* ---------------- 穆赫兰道 ---------------- */
  // 贝蒂：好莱坞式的光芒四射
  betty: () => (
    <g>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M50 50 L${50 + Math.cos(i * 0.3927) * 70} ${50 + Math.sin(i * 0.3927) * 70} L${50 + Math.cos((i + 0.5) * 0.3927) * 70} ${50 + Math.sin((i + 0.5) * 0.3927) * 70}Z`} fill="#fff6b0" opacity={i % 2 ? 0.0 : 0.22} />
      ))}
      <Bust fill="#f4efe6" w={34} y={80} />
      <path d="M38 80 Q50 90 62 80" fill="#e8dcc8" {...S} />
      <Neck fill="#f5d9c3" y={62} />
      <path d="M32 50 Q22 22 50 18 Q78 22 68 50 Q72 82 60 92 L40 92 Q28 82 32 50Z" fill="#f2cf63" {...S} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${30 - (i % 2) * 2} ${60 + i * 8} q-8 4 -2 10 q8 2 6 -6`} fill="#f2cf63" stroke={INK} strokeWidth="1" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path key={'r' + i} d={`M${70 + (i % 2) * 2} ${60 + i * 8} q8 4 2 10 q-8 2 -6 -6`} fill="#f2cf63" stroke={INK} strokeWidth="1" />
      ))}
      <path d="M35 46 Q35 28 50 28 Q65 28 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#f9e0cc" {...S} />
      <path d="M34 42 Q36 26 50 26 Q64 26 66 42 Q58 32 50 36 Q42 32 34 42Z" fill="#f2cf63" {...S} />
      <Eyes y={47} dx={8} rx={3.6} ry={3} pr={1.8} fill="#fff" />
      <circle cx="42.8" cy="46.2" r=".6" fill="#fff" />
      <circle cx="58.8" cy="46.2" r=".6" fill="#fff" />
      <path d="M38 42 Q42 39 46 42 M54 42 Q58 39 62 42" stroke="#9a6a2a" strokeWidth="1.4" fill="none" />
      <path d="M40 58 Q50 70 60 58 Q50 60 40 58Z" fill="#fff" {...S} />
      <path d="M38 57 Q50 62 62 57" stroke="#d6304a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="38" cy="54" r="3.4" fill="#ff9aa0" opacity=".5" />
      <circle cx="62" cy="54" r="3.4" fill="#ff9aa0" opacity=".5" />
    </g>
  ),

  // 丽塔：黑发、墨镜与蓝盒子钥匙
  rita: () => (
    <g>
      <Bust fill="#1a1a22" w={36} y={80} />
      <path d="M36 82 Q50 100 64 82" fill="#e8dfd0" {...S} />
      <Neck fill="#ead0b8" y={62} />
      <path d="M26 50 Q14 14 50 12 Q86 14 74 50 Q80 80 70 96 Q64 70 66 52 L34 52 Q36 70 30 96 Q20 80 26 50Z" fill="#0f0d12" {...S} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f4dcc6" {...S} />
      <path d="M33 44 Q36 22 50 24 Q64 22 67 44 Q60 30 50 34 Q40 30 33 44Z" fill="#0f0d12" {...S} />
      <path d="M32 44 Q36 42 48 44 L46 52 Q38 54 32 48Z M68 44 Q64 42 52 44 L54 52 Q62 54 68 48Z" fill="#14101e" fillOpacity=".9" stroke={INK} strokeWidth="2" />
      <path d="M36 45 l6 0 M58 45 l6 0" stroke="#c46ae8" strokeWidth="1.2" />
      <path d="M48 46 H52" stroke={INK} strokeWidth="2" />
      <path d="M42 60 Q46 56 50 58 Q54 56 58 60 Q50 67 42 60Z" fill="#b8102a" {...S} />
      <circle cx="58" cy="64" r=".9" fill={INK} />
      <g transform="translate(60 96) rotate(-10)">
        <rect width="24" height="20" fill="#38b8d6" {...S} />
        <path d="M0 0 L12 -6 L24 0" fill="#1f8ea8" {...S} />
        <circle cx="12" cy="10" r="2.6" fill="#0a0a12" />
      </g>
      <path d="M22 106 h10 M32 106 v-5 M32 106 v5 M28 106 v-3" stroke="#38b8d6" strokeWidth="2" />
      <circle cx="22" cy="106" r="3.2" fill="none" stroke="#38b8d6" strokeWidth="2" />
    </g>
  ),

  // 戴安·塞尔温：黯淡的脸、左轮枪与蓝钥匙
  dianeS: () => (
    <g>
      <Bust fill="#6a6a78" w={36} y={80} />
      <Neck fill="#c9b5a6" y={62} />
      <path d="M30 56 Q22 20 50 16 Q80 18 72 56 Q74 76 66 88 Q70 62 64 50 L36 50 Q30 62 34 88 Q26 76 30 56Z" fill="#3a2a22" {...S} />
      <path d="M26 30 L22 36 M74 30 L78 36 M30 22 L24 20" stroke="#3a2a22" strokeWidth="2" />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#d9c4b4" {...S} />
      <path d="M50 28 Q66 28 66 46 Q66 66 50 70Z" fill="#000" opacity=".35" />
      <path d="M33 44 Q36 24 50 26 Q62 24 67 44 Q56 32 44 34 Q36 36 33 44Z" fill="#3a2a22" {...S} />
      <ellipse cx="42" cy="47" rx="4" ry="2.6" fill="#f0e8e0" stroke={INK} />
      <ellipse cx="58" cy="47" rx="4" ry="2.6" fill="#f0e8e0" stroke={INK} />
      <circle cx="42.4" cy="47.6" r="1.4" fill={INK} />
      <circle cx="58.4" cy="47.6" r="1.4" fill={INK} />
      <path d="M37 50 Q42 55 47 50 M53 50 Q58 55 63 50" stroke="#6a4a6a" strokeWidth="1.6" fill="none" opacity=".7" />
      <path d="M44 61 Q50 59 56 62" stroke="#6a2a30" strokeWidth="1.6" fill="none" />
      <path d="M58 52 Q60 62 58 70" stroke="#7ac2e8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <g transform="translate(8 96) rotate(8)">
        <path d="M0 6 H26 V14 H10 L8 22 H0Z" fill="#33363c" {...S} />
        <rect x="24" y="4" width="6" height="8" fill="#1d1f24" stroke={INK} />
        <circle cx="12" cy="9" r="3" fill="none" stroke="#999" />
      </g>
      <g transform="translate(62 100)">
        <circle cx="4" cy="4" r="4" fill="none" stroke="#38b8d6" strokeWidth="2.4" />
        <path d="M8 4 H26 M20 4 v6 M25 4 v4" stroke="#38b8d6" strokeWidth="2.4" />
      </g>
    </g>
  ),

  // 牛仔：侧脸、帽檐与套索
  cowboy: () => (
    <g>
      <path d="M8 121 Q8 86 32 82 L60 80 Q84 84 86 121Z" fill="#8a5a34" {...S} />
      <path d="M44 82 L56 92 L50 108 L40 94Z" fill="#e8dfc8" {...S} />
      <path d="M46 84 Q56 96 54 106" stroke="#3a6a9a" strokeWidth="3" fill="none" />
      <path d="M40 60 L50 68 L48 82 L34 84 L36 66Z" fill="#c8977a" {...S} />
      <path d="M32 46 Q32 28 48 28 Q64 28 66 40 L72 50 L66 54 L68 60 L62 62 Q58 70 50 68 Q44 66 38 62 Q32 56 32 46Z" fill="#d9a888" {...S} />
      <path d="M56 38 Q64 38 66 42" stroke={INK} strokeWidth="2.4" fill="none" />
      <ellipse cx="58" cy="45" rx="3.6" ry="2" fill="#fff" stroke={INK} />
      <circle cx="59.5" cy="45" r="1.3" fill={INK} />
      <path d="M62 62 Q66 61 70 58" stroke="#7a3a30" strokeWidth="1.6" fill="none" />
      <path d="M46 52 L50 60" stroke="#b07a5e" />
      <path d="M32 50 Q38 56 42 60" stroke="#8a5a40" fill="none" />
      <path d="M6 36 Q4 28 14 28 Q30 24 36 18 Q50 10 66 16 Q72 24 76 30 Q96 32 98 38 Q88 42 66 38 L38 36 Q18 40 6 36Z" fill="#e4d2a6" {...S} />
      <path d="M34 22 Q50 16 68 22 L68 30 Q50 26 34 30Z" fill="#b8996a" {...S} />
      <path d="M8 100 Q-2 80 14 70 Q28 66 30 78" fill="none" stroke="#d9c07a" strokeWidth="2.4" strokeDasharray="1 3" />
      <path d="M14 70 Q6 62 14 56" stroke="#d9c07a" strokeWidth="2" fill="none" />
    </g>
  ),

  // 沉默俱乐部歌手：包厢中的蓝色歌声
  rebekah: () => (
    <g>
      <rect width="100" height="120" fill="#06122a" />
      <path d="M0 0 H100 V20 Q75 40 50 20 Q25 40 0 20Z" fill="#1a3a8a" />
      <path d="M50 20 L24 120 H76Z" fill="#7aa8ff" opacity=".18" />
      <rect x="0" y="100" width="100" height="21" fill="#0a1a44" {...S} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={6 + i * 12} y="104" width="4" height="14" rx="2" fill="#1c3a8a" stroke={INK} strokeWidth=".8" />
      ))}
      <path d="M14 121 Q14 84 36 80 H64 Q86 84 86 121Z" fill="#101a3a" {...S} />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={30 + (i % 8) * 6.2} cy={90 + Math.floor(i / 8) * 8} r="1" fill="#9ac0ff" opacity=".7" />
      ))}
      <Neck fill="#d0b49e" y={62} />
      <path d="M28 56 Q18 14 50 12 Q82 14 72 56 Q74 80 66 94 Q70 62 64 50 L36 50 Q30 62 34 94 Q26 80 28 56Z" fill="#0b0d1c" {...S} />
      <path d="M35 46 Q35 28 50 28 Q65 28 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#e4c8b2" {...S} />
      <path d="M50 28 Q65 28 65 46 Q65 66 50 70Z" fill="#06122a" opacity=".4" />
      <path d="M33 44 Q36 24 50 26 Q64 24 67 44 Q58 32 50 34 Q42 32 33 44Z" fill="#0b0d1c" {...S} />
      <path d="M38 46 Q42 43 46 46 M54 46 Q58 43 62 46" stroke={INK} strokeWidth="1.6" fill="none" />
      <path d="M36 44 l-3 -2 M64 44 l3 -2" stroke={INK} strokeWidth="1.4" />
      <ellipse cx="50" cy="60" rx="5" ry="4.2" fill="#2a0a14" {...S} />
      <path d="M40 50 Q37 58 40 66" stroke="#9ad4ff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M60 50 Q63 58 60 66" stroke="#9ad4ff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M72 60 q6 3 0 6 M78 56 q10 7 0 14 M84 52 q14 11 0 22" stroke="#7aa8ff" strokeWidth="1.4" fill="none" opacity=".8" />
    </g>
  ),

  // 温基餐厅后面的人：墙角后的恐惧
  bum: () => (
    <g>
      <rect width="100" height="120" fill="#17120e" />
      {Array.from({ length: 10 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => (
          <rect key={r + '-' + c} x={c * 14 - (r % 2) * 7} y={r * 12} width="13" height="11" fill={(r + c) % 2 ? '#4a2a1e' : '#3a2018'} />
        ))
      )}
      <path d="M56 -4 H104 V124 H56 Q60 70 56 -4Z" fill="#8a6a50" opacity=".0" />
      <path d="M44 30 Q40 26 46 24 Q62 10 80 24 Q94 36 90 60 Q94 84 80 100 Q66 110 56 100 Q44 90 46 60Z" fill="#0b0705" {...S} />
      <path d="M52 40 Q50 66 54 90" stroke="#3a2a22" strokeWidth="3" fill="none" />
      <path d="M52 30 Q58 20 70 18 Q84 18 88 30 Q70 28 56 40Z" fill="#241a14" {...S} />
      {[[60, 40], [64, 76], [74, 88], [82, 70], [70, 28]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q-10 4 -12 14 M${x} ${y} q6 8 4 18`} stroke="#241a14" strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx="64" cy="48" rx="7" ry="9" fill="#050302" />
      <ellipse cx="82" cy="48" rx="7" ry="9" fill="#050302" />
      <circle cx="63" cy="50" r="2" fill="#f0e8d0" />
      <circle cx="81" cy="50" r="2" fill="#f0e8d0" />
      <path d="M62 66 Q72 76 84 66 Q78 70 72 70 Q66 70 62 66Z" fill="#150808" stroke="#6a5a4a" strokeWidth=".8" />
      <path d="M58 62 Q72 60 88 62" stroke="#6a5a4a" strokeWidth="1" opacity=".5" fill="none" />
      <path d="M44 24 V120" stroke="#2a1a12" strokeWidth="3" />
    </g>
  ),

  // 罗克先生：轮椅与玻璃隔间
  roque: () => (
    <g>
      <rect x="0" y="0" width="100" height="121" fill="#0a0612" />
      <rect x="8" y="8" width="84" height="104" rx="3" fill="#2a1a3a" opacity=".6" stroke="#8a6ab0" strokeWidth="1.6" />
      <path d="M12 12 L40 108 M24 10 L70 110" stroke="#fff" strokeOpacity=".12" strokeWidth="6" />
      <path d="M20 112 V64 Q20 52 32 52 H68 Q80 52 80 64 V112Z" fill="#4a2a34" {...S} />
      <path d="M30 90 H70 V112 H30Z" fill="#5a3a44" {...S} />
      <circle cx="24" cy="106" r="12" fill="none" stroke="#bbb" strokeWidth="2.4" />
      <circle cx="24" cy="106" r="2" fill="#bbb" />
      <path d="M34 66 Q50 58 66 66 L70 96 H30Z" fill="#e8e2d4" {...S} />
      <Neck fill="#e0ccb8" y={52} h={16} />
      <path d="M37 40 Q37 22 50 22 Q63 22 63 40 Q63 58 50 62 Q37 58 37 40Z" fill="#eadacb" {...S} />
      <path d="M36 36 Q36 26 40 24 M64 36 Q64 26 60 24" stroke="#c8c0b8" strokeWidth="2.4" fill="none" />
      <ellipse cx="44" cy="40" rx="3.4" ry="2.8" fill="#0c0c10" />
      <ellipse cx="56" cy="40" rx="3.4" ry="2.8" fill="#0c0c10" />
      <circle cx="43" cy="39" r=".9" fill="#fff" />
      <circle cx="55" cy="39" r=".9" fill="#fff" />
      <path d="M40 36 Q44 33 47 35 M53 35 Q56 33 60 36" stroke="#9a8a80" strokeWidth="1" fill="none" />
      <path d="M43 52 Q50 56 57 51" stroke="#7a4a44" strokeWidth="1.6" fill="none" />
      <rect x="64" y="70" width="18" height="12" rx="2" fill="#111" {...S} />
      <path d="M68 70 q6 -12 14 -4" stroke="#222" strokeWidth="2" fill="none" />
    </g>
  ),

  // 亚当·凯舍：场记板与导演椅
  adam: () => (
    <g>
      <Bust fill="#2a2a30" w={36} y={78} />
      <path d="M38 78 L50 96 L62 78Z" fill="#d8d0c0" {...S} />
      <Neck fill="#d6b49a" y={62} />
      <path d="M35 46 Q35 28 50 28 Q65 28 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#e1bfa5" {...S} />
      <path d="M33 44 Q30 20 52 18 Q72 20 67 44 Q64 30 50 30 Q38 28 33 44Z" fill="#3a2418" {...S} />
      <path d="M33 44 Q36 40 46 42 L45 51 Q38 53 33 49Z M67 44 Q64 40 54 42 L55 51 Q62 53 67 49Z" fill="#161619" fillOpacity=".9" stroke={INK} strokeWidth="1.6" />
      <path d="M46 44 H54" stroke={INK} strokeWidth="1.8" />
      <path d="M42 60 Q50 63 58 60" stroke="#6a2a2a" strokeWidth="1.6" fill="none" />
      <path d="M36 56 Q40 64 44 62 M64 56 Q60 64 56 62" stroke="#3a2418" strokeWidth=".9" fill="none" />
      <g transform="translate(18 88) rotate(-6)">
        <rect y="8" width="64" height="26" fill="#18181c" {...S} />
        <path d="M0 8 L8 -4 H20 L12 8Z M16 8 L24 -4 H36 L28 8Z M32 8 L40 -4 H52 L44 8Z M48 8 L56 -4 H66 L64 8Z" fill="#f2f0ea" stroke={INK} strokeWidth="1.2" />
        <path d="M4 18 H58 M4 26 H40" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" />
      </g>
      <path d="M80 56 L92 40 L98 50 L84 62Z" fill="#d6a23a" {...S} />
    </g>
  ),

  // 丹的梦里的老夫妇：门缝下的两张笑脸
  oldcouple: () => (
    <g>
      <rect width="100" height="121" fill="#0c0806" />
      <path d="M0 0 H100 V84 H0Z" fill="#3a2a22" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={i * 20 + 2} y="10" width="16" height="64" rx="2" fill="#2a1c16" stroke="#000" strokeOpacity=".5" />
      ))}
      <circle cx="82" cy="46" r="3" fill="#caa23a" stroke={INK} />
      <rect y="84" width="100" height="6" fill="#ffd27a" opacity=".85" />
      <path d="M0 90 H100 V121 H0Z" fill="#5a3a22" />
      <g>
        <circle cx="30" cy="104" r="19" fill="#f0e2d0" {...S} />
        <path d="M12 98 Q14 80 30 80 Q48 80 48 98 Q42 88 30 88 Q18 88 12 98Z" fill="#e8e4de" {...S} />
        <ellipse cx="23" cy="100" rx="5" ry="4.4" fill="#fff" stroke={INK} />
        <ellipse cx="37" cy="100" rx="5" ry="4.4" fill="#fff" stroke={INK} />
        <circle cx="24.6" cy="101" r="1.6" fill={INK} />
        <circle cx="35.4" cy="101" r="1.6" fill={INK} />
        <path d="M18 112 Q30 128 42 112 Q30 116 18 112Z" fill="#2a0808" stroke={INK} strokeWidth="1" />
        <path d="M20 112 h4 v3 h-4Z M26 113 h4 v4 h-4Z M32 113 h4 v4 h-4Z M38 112 h3 v3 h-3Z" fill="#fff" />
      </g>
      <g>
        <circle cx="72" cy="106" r="17" fill="#ead6c2" {...S} />
        <path d="M56 100 Q58 86 72 86 Q86 86 88 100 Q80 92 72 94 Q62 92 56 100Z" fill="#f4f0ea" {...S} />
        <path d="M60 94 Q58 112 64 118 Q68 108 66 96Z" fill="#f4f0ea" stroke={INK} strokeWidth="1" />
        <ellipse cx="66" cy="102" rx="4.6" ry="4" fill="#fff" stroke={INK} />
        <ellipse cx="79" cy="102" rx="4.6" ry="4" fill="#fff" stroke={INK} />
        <circle cx="67.5" cy="103" r="1.5" fill={INK} />
        <circle cx="77.5" cy="103" r="1.5" fill={INK} />
        <path d="M60 112 Q72 126 84 112 Q72 116 60 112Z" fill="#2a0808" stroke={INK} strokeWidth="1" />
      </g>
    </g>
  ),

  /* ---------------- 蓝丝绒 ---------------- */
  // 杰弗里：衣橱百叶窗后的眼睛 + 草丛中的耳朵
  jeffrey: () => (
    <g>
      <rect x="6" y="4" width="88" height="82" fill="#3a2a1e" {...S} />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <path d={`M10 ${10 + i * 8} L90 ${6 + i * 8}`} stroke="#12090a" strokeWidth="5" />
          <path d={`M10 ${12 + i * 8} L90 ${8 + i * 8}`} stroke="#8a5a3a" strokeWidth="1.2" />
        </g>
      ))}
      <path d="M14 22 Q28 14 48 20 Q52 38 36 46 Q22 40 14 22Z" fill="#050303" opacity=".75" />
      <g>
        <ellipse cx="38" cy="38" rx="6" ry="4" fill="#f0e6d8" />
        <circle cx="38.6" cy="38" r="2.4" fill="#2a5a8a" />
        <circle cx="38.6" cy="38" r="1" fill={INK} />
        <ellipse cx="62" cy="36" rx="6" ry="4" fill="#f0e6d8" />
        <circle cx="62.6" cy="36" r="2.4" fill="#2a5a8a" />
        <circle cx="62.6" cy="36" r="1" fill={INK} />
        <path d="M30 31 Q38 27 46 31 M54 29 Q62 25 70 29" stroke="#2a1a10" strokeWidth="2" fill="none" />
      </g>
      <path d="M0 86 H100 V121 H0Z" fill="#26421a" {...S} />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${(i * 11) % 100} 121 q${i % 2 ? 2 : -2} -14 ${i % 3 ? 3 : -3} -${22 + (i % 5) * 3}`} stroke="#4a7a2a" strokeWidth="1.2" fill="none" />
      ))}
      <path d="M32 112 Q28 90 46 92 Q62 94 60 110 Q60 120 50 118 Q54 108 48 104 Q44 112 40 114Z" fill="#d8aa90" {...S} />
      <path d="M44 100 Q50 98 52 106" stroke="#8a5a44" fill="none" />
      {[[36, 96], [40, 90], [56, 98], [60, 104]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.3" fill="#111" />
      ))}
    </g>
  ),

  // 桃乐丝：蓝丝绒与麦克风
  dorothy: () => (
    <g>
      <path d="M0 121 Q10 84 36 78 H64 Q90 84 100 121Z" fill="#2a47c8" {...S} />
      <path d="M14 121 Q26 94 40 86 M30 121 Q40 100 48 92 M86 121 Q74 94 60 86 M70 121 Q62 100 52 92" stroke="#7a98ff" strokeWidth="1.4" fill="none" opacity=".8" />
      <Neck fill="#e8cdb8" y={62} />
      <path d="M26 56 Q16 16 50 12 Q84 16 74 56 Q76 76 68 90 Q70 62 64 50 L36 50 Q30 62 32 90 Q24 76 26 56Z" fill="#0c0a10" {...S} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f2d9c4" {...S} />
      <path d="M33 44 Q36 22 50 24 Q64 22 67 44 Q60 30 50 32 Q40 30 33 44Z" fill="#0c0a10" {...S} />
      <path d="M36 44 Q42 40 47 44 Q42 50 36 44Z M64 44 Q58 40 53 44 Q58 50 64 44Z" fill="#2a47c8" opacity=".8" />
      <Eyes y={45} dx={8} rx={2.8} ry={1.8} pr={1.4} />
      <path d="M38 40 Q42 36 47 39 M62 40 Q58 36 53 39" stroke={INK} strokeWidth="1.5" fill="none" />
      <path d="M41 59 Q46 54 50 57 Q54 54 59 59 Q50 66 41 59Z" fill="#c0102a" {...S} />
      <path d="M62 46 Q64 54 60 62" stroke="#6ab0ff" strokeWidth="1.2" fill="none" />
      <path d="M72 120 L72 76 Q72 68 80 68" stroke="#999" strokeWidth="3" fill="none" />
      <rect x="76" y="62" width="8" height="12" rx="4" fill="#cfd4d8" {...S} />
      <path d="M77 66 H83 M77 69 H83" stroke="#555" />
      <circle cx="80" cy="30" r="14" fill="#5a8aff" opacity=".18" />
    </g>
  ),

  // 弗兰克：防毒面罩与吸入器
  frank: () => (
    <g>
      <Bust fill="#1a1612" w={40} y={78} />
      <path d="M38 78 L50 92 L62 78Z" fill="#bdb8a6" {...S} />
      <path d="M30 78 L40 121 M70 78 L60 121" stroke="#4a3a2a" strokeWidth="1.2" />
      <Neck fill="#8a7a6a" y={62} />
      <path d="M32 46 Q32 24 50 24 Q68 24 68 46 Q68 68 50 74 Q32 68 32 46Z" fill="#6a6f68" {...S} />
      <path d="M32 40 Q30 24 50 24 Q70 24 68 40" fill="#2a2420" {...S} />
      <path d="M34 36 Q50 30 66 36" stroke="#999" strokeWidth="1" fill="none" />
      <circle cx="42" cy="46" r="7" fill="#101418" stroke="#2a2e32" strokeWidth="3" />
      <circle cx="58" cy="46" r="7" fill="#101418" stroke="#2a2e32" strokeWidth="3" />
      <circle cx="40" cy="44" r="2" fill="#9ad4ff" opacity=".8" />
      <circle cx="56" cy="44" r="2" fill="#9ad4ff" opacity=".8" />
      <circle cx="43" cy="47" r="1.6" fill="#ff3a2a" />
      <circle cx="59" cy="47" r="1.6" fill="#ff3a2a" />
      <path d="M32 40 L68 40 M34 52 L66 52" stroke="#222" strokeWidth="1.6" />
      <ellipse cx="50" cy="62" rx="8" ry="9" fill="#2e3236" {...S} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M43 ${58 + i * 3} H57`} stroke="#8a9096" strokeWidth="1" />
      ))}
      <path d="M50 70 Q50 92 70 90 Q88 88 86 104" stroke="#4a4e52" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="78" y="100" width="16" height="20" rx="3" fill="#8a2a22" {...S} />
      <rect x="78" y="106" width="16" height="5" fill="#d8d0c0" />
      <path d="M32 36 L24 34 M68 36 L76 34" stroke="#2a2a2a" strokeWidth="2.4" />
    </g>
  ),

  // 桑迪：梦中的白衣少女与知更鸟
  sandy: () => (
    <g>
      <circle cx="50" cy="48" r="40" fill="#fff" opacity=".1" />
      <circle cx="50" cy="48" r="30" fill="#fff" opacity=".1" />
      <Bust fill="#f4f2f6" w={34} y={80} />
      <path d="M36 82 Q50 96 64 82" fill="none" stroke="#c8c4d8" strokeWidth="1.4" />
      <Neck fill="#f6dfcc" y={62} />
      <path d="M30 56 Q16 16 50 12 Q84 16 70 56 Q74 84 64 104 Q68 66 64 52 L36 52 Q32 66 36 104 Q26 84 30 56Z" fill="#f6dc7a" {...S} />
      <path d="M35 46 Q35 28 50 28 Q65 28 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#fbe8d8" {...S} />
      <path d="M34 44 Q38 26 52 28 Q64 28 66 44 Q56 34 44 34 Q38 36 34 44Z" fill="#f6dc7a" {...S} />
      <path d="M38 46 Q42 49 46 46 M54 46 Q58 49 62 46" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M38 42 Q42 40 46 42 M54 42 Q58 40 62 42" stroke="#a88a3a" strokeWidth="1" fill="none" />
      <path d="M44 59 Q50 63 56 59" stroke="#d2506a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="39" cy="54" r="3" fill="#ffb0b8" opacity=".5" />
      <circle cx="61" cy="54" r="3" fill="#ffb0b8" opacity=".5" />
      <g transform="translate(66 92)">
        <ellipse cx="10" cy="8" rx="11" ry="8" fill="#6a4a3a" {...S} />
        <path d="M2 10 Q10 22 20 10 Q14 16 2 10Z" fill="#e8742a" {...S} />
        <circle cx="19" cy="4" r="5" fill="#4a3a30" {...S} />
        <path d="M23 3 L30 4 L23 6Z" fill="#e8b02a" stroke={INK} strokeWidth=".8" />
        <path d="M30 4 L36 -2 M30 4 L36 5" stroke="#222" strokeWidth="1.2" />
        <circle cx="19" cy="3" r="1" fill="#fff" />
        <path d="M6 16 v6 M12 16 v6" stroke="#caa" strokeWidth="1.4" />
      </g>
    </g>
  ),

  // 本：粉底、卷发与当话筒用的工作灯
  ben: () => (
    <g>
      <Bust fill="#7a5a24" w={36} y={78} />
      {[38, 46, 54, 62].map((x, i) => (
        <circle key={x} cx={x} cy={86 + (i % 2) * 8} r="2.2" fill="#5a4014" opacity=".7" />
      ))}
      <path d="M36 78 L50 108 L64 78 Q58 90 50 90 Q42 90 36 78Z" fill="#f0e8f0" {...S} />
      <path d="M40 82 q-4 6 0 12 q4 -4 2 -10 M60 82 q4 6 0 12 q-4 -4 -2 -10" fill="#f0e8f0" stroke={INK} strokeWidth="1" />
      <Neck fill="#efe8dc" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f4f1e8" {...S} />
      <path d="M32 40 Q26 22 40 16 Q50 8 62 16 Q76 22 68 40 Q66 28 50 26 Q34 28 32 40Z" fill="#6a2a22" {...S} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={34 + i * 8} cy={20 + (i % 2) * 3} r="4" fill="#6a2a22" stroke={INK} strokeWidth="1" />
      ))}
      <path d="M38 41 Q42 37 46 41 M54 41 Q58 37 62 41" stroke="#2a1a10" strokeWidth="1" fill="none" />
      <path d="M36 46 Q42 42 47 46 Q42 50 36 46Z M64 46 Q58 42 53 46 Q58 50 64 46Z" fill="#fff" stroke={INK} />
      <circle cx="42" cy="46" r="1.8" fill="#3a5a8a" />
      <circle cx="58" cy="46" r="1.8" fill="#3a5a8a" />
      <path d="M36 44 Q40 38 46 42 M64 44 Q60 38 54 42" stroke="#6a3a9a" strokeWidth="2" fill="none" opacity=".6" />
      <path d="M36 52 Q40 56 44 54 M64 52 Q60 56 56 54" stroke="#d8d2c4" strokeWidth="2" fill="none" opacity=".8" />
      <path d="M43 62 Q50 58 57 62 Q50 66 43 62Z" fill="#b01a3a" {...S} />
      <g transform="translate(58 76) rotate(-24)">
        <rect width="8" height="10" fill="#4a4a4a" {...S} />
        <path d="M-2 0 H10 L12 -8 H-4Z" fill="#9a9a9a" {...S} />
        <circle cx="4" cy="-12" r="6" fill="#fff6b0" stroke={INK} />
      </g>
      <circle cx="64" cy="60" r="14" fill="#fff6b0" opacity=".25" />
    </g>
  ),

  // 黄衣人：僵立的黄色西装
  yellowman: () => (
    <g>
      <rect width="100" height="121" fill="#7a6a14" opacity=".4" />
      <path d="M10 121 Q10 84 34 78 L66 78 Q90 84 90 121Z" fill="#e8c82a" {...S} />
      <path d="M36 78 L50 104 L64 78 L56 76 L50 84 L44 76Z" fill="#f6f2e0" {...S} />
      <path d="M48 86 H52 L53 102 L50 106 L47 102Z" fill="#6a1a1a" />
      <path d="M50 78 V121 M30 90 L22 114 M70 90 L78 114" stroke="#9a8210" strokeWidth="1.4" />
      <Neck fill="#bcc8c4" y={62} />
      <g transform="rotate(-6 50 50)">
        <path d="M35 46 Q35 26 50 26 Q65 26 65 46 Q65 67 50 71 Q35 67 35 46Z" fill="#c6d2cc" {...S} />
        <path d="M34 42 Q34 22 50 22 Q66 22 66 42 Q58 30 50 32 Q42 30 34 42Z" fill="#6a5a3a" {...S} />
        <ellipse cx="43" cy="46" rx="3.8" ry="2.4" fill="#fff" stroke={INK} />
        <ellipse cx="58" cy="46" rx="3.8" ry="2.4" fill="#fff" stroke={INK} />
        <circle cx="44" cy="46" r="1.2" fill={INK} />
        <circle cx="57" cy="47" r="1.2" fill={INK} />
        <path d="M44 61 Q50 64 57 61" stroke="#6a4a44" strokeWidth="1.6" fill="none" />
        <circle cx="56" cy="34" r="2.2" fill="#3a0606" />
        <path d="M56 36 Q58 48 55 58" stroke="#a01010" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      <path d="M0 108 Q50 98 100 108" stroke="#fff" strokeOpacity=".15" fill="none" />
    </g>
  ),

  /* ---------------- 我心狂野 ---------------- */
  // 水手：蛇皮夹克 + 打火机的火光
  sailor: () => (
    <g>
      <Bust fill="#6a8a3a" w={40} y={78} />
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => (
          <path
            key={r + '-' + c}
            d={`M${14 + c * 11 + (r % 2) * 5} ${86 + r * 7} l5 -4 l5 4 l-5 4Z`}
            fill={(r + c) % 2 ? '#d6b83a' : '#3a5a1e'}
            stroke={INK}
            strokeWidth=".8"
          />
        ))
      )}
      <path d="M36 78 L50 92 L64 78" fill="#f2f0e6" {...S} />
      <Neck fill="#d29a74" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#e0aa84" {...S} />
      <path d="M34 46 Q42 52 50 70 Q34 66 34 46Z" fill="#ff8a2a" opacity=".4" />
      <path d="M30 44 Q24 8 52 8 Q80 8 70 44 Q66 26 52 24 Q38 24 30 44Z" fill="#14100e" {...S} />
      <path d="M36 14 Q52 6 64 16" stroke="#6a5a4a" strokeWidth="1.6" fill="none" />
      <Eyes y={46} dx={8} rx={3} ry={1.8} pr={1.3} />
      <path d="M37 41 L46 43 M63 41 L54 43" stroke="#14100e" strokeWidth="2" />
      <path d="M42 60 Q50 58 58 60" stroke="#7a3a2a" strokeWidth="1.8" fill="none" />
      <path d="M58 60 L72 56" stroke="#f0ead8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M74 80 L82 70 L90 80 L82 92Z" fill="#cfd4d8" {...S} />
      <path d="M82 70 Q76 60 82 52 Q88 60 82 70Z" fill="#ffb02a" />
      <path d="M82 68 Q80 62 82 58 Q85 62 82 68Z" fill="#fff6b0" />
    </g>
  ),

  // 劳拉：蓬松的金色卷发 + 红唇香烟
  lula: () => (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI * (0.75 + (i / 13) * 1.5);
        return <circle key={i} cx={50 + Math.cos(a) * 30} cy={46 + Math.sin(a) * 30} r="11" fill="#f2dc86" stroke={INK} strokeWidth="1.2" />;
      })}
      <path d="M20 121 Q22 88 40 82 H60 Q78 88 80 121Z" fill="#14100e" {...S} />
      <path d="M36 82 Q50 96 64 82" fill="#e8b890" />
      <Neck fill="#ecc4a0" y={62} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 67 50 71 Q33 67 33 46Z" fill="#f4d0b0" {...S} />
      <path d="M32 40 Q34 22 50 22 Q66 22 68 40 Q58 28 50 30 Q40 28 32 40Z" fill="#f2dc86" {...S} />
      <path d="M36 46 Q42 42 47 46 Q42 50 36 46Z M64 46 Q58 42 53 46 Q58 50 64 46Z" fill="#fff" stroke={INK} />
      <circle cx="42" cy="46" r="1.6" fill="#2a4a2a" />
      <circle cx="58" cy="46" r="1.6" fill="#2a4a2a" />
      <path d="M34 44 Q38 40 46 43 M66 44 Q62 40 54 43" stroke={INK} strokeWidth="2" fill="none" />
      <path d="M40 59 Q46 54 50 57 Q54 54 60 59 Q50 69 40 59Z" fill="#d8102a" {...S} />
      <path d="M56 62 L76 54" stroke="#f4f0e4" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="77" cy="53.6" r="1.6" fill="#ff7a2a" />
      <path d="M78 50 q5 -6 0 -12" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <path d="M42 100 q8 8 16 0" stroke="#c0102a" strokeWidth="2" fill="none" />
      <path d="M50 108 l-4 -4 l4 -3 l4 3Z" fill="#c0102a" />
    </g>
  ),

  // 鲍比·佩鲁：丝袜蒙面，挤压变形的五官
  bobbyperu: () => (
    <g>
      <Bust fill="#3a2a22" w={38} y={80} />
      <path d="M38 80 L50 94 L62 80Z" fill="#c9bfa8" {...S} />
      <Neck fill="#b8a090" y={64} h={16} />
      <path d="M33 48 Q31 26 50 26 Q69 26 67 48 Q67 68 50 72 Q33 68 33 48Z" fill="#d6b49c" {...S} />
      <path d="M33 48 Q31 26 50 26 Q69 26 67 48 Q67 68 50 72 Q33 68 33 48Z" fill="#c8a690" opacity=".6" />
      <path d="M34 36 Q50 30 66 36" stroke="#8a6a58" strokeWidth="1" fill="none" />
      <path d="M44 30 Q50 24 56 30" fill="#6a4a3a" opacity=".5" />
      <path d="M32 44 H68 M32 50 H68 M34 56 H66 M36 62 H64 M34 38 H66" stroke="#8a6a58" strokeWidth=".6" opacity=".55" />
      <ellipse cx="42" cy="46" rx="4.4" ry="2.2" fill="#e8dcc8" stroke="#6a4a3a" />
      <ellipse cx="58" cy="46" rx="4.4" ry="2.2" fill="#e8dcc8" stroke="#6a4a3a" />
      <circle cx="43" cy="46" r="1.2" fill={INK} />
      <circle cx="57" cy="46" r="1.2" fill={INK} />
      <path d="M44 50 Q50 58 56 50 Q50 54 44 50Z" fill="#b08a74" />
      <path d="M38 60 Q50 54 62 60" stroke={INK} strokeWidth="1.4" fill="none" />
      <path d="M40 62 Q50 72 60 62 Q50 66 40 62Z" fill="#3a1a14" stroke={INK} strokeWidth="1" />
      <path d="M43 63 h2 v3 h-2Z M49 64 h3 v3 h-3Z M56 63 h2 v2 h-2Z" fill="#c8b050" />
      <path d="M22 36 Q50 4 78 36 L72 34 Q50 22 28 34Z" fill="#2a1e18" {...S} />
      <path d="M26 36 Q50 30 74 36" stroke="#111" strokeWidth="3" fill="none" />
      <path d="M33 52 q-4 4 0 8 M67 52 q4 4 0 8" stroke="#8a6a58" strokeWidth=".8" fill="none" />
    </g>
  ),

  // 玛丽埃塔：满脸红唇膏的疯狂
  marietta: () => (
    <g>
      <path d={spikeD(50, 46, 24, 40, 18, 2.7, Math.PI * 0.7, Math.PI * 2.3)} fill="#8a1a1a" stroke={INK} strokeWidth="1.2" />
      <Bust fill="#1a1a1e" w={36} y={80} />
      <Neck fill="#e0b9a0" y={62} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 67 50 72 Q33 67 33 46Z" fill="#e8c4aa" {...S} />
      <path d="M36 62 Q30 48 40 42 Q50 56 62 44 Q72 54 62 68 Q50 80 36 62Z" fill="#d6102a" opacity=".92" />
      <path d="M32 54 Q40 60 48 70 M68 50 Q60 66 52 74 M44 40 Q50 36 56 40" stroke="#d6102a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M42 62 Q50 56 58 62 Q50 68 42 62Z" fill="#7a0614" />
      <path d="M36 40 Q42 34 48 40 M52 40 Q58 34 64 40" stroke={INK} strokeWidth="2.6" fill="none" />
      <ellipse cx="42" cy="46" rx="4.4" ry="3.4" fill="#fff" stroke={INK} />
      <ellipse cx="58" cy="46" rx="4.4" ry="3.4" fill="#fff" stroke={INK} />
      <circle cx="42.4" cy="46.4" r="1.4" fill={INK} />
      <circle cx="57.6" cy="46.4" r="1.4" fill={INK} />
      <path d="M38 50 Q36 62 40 70 M62 50 Q64 62 60 70" stroke="#111" strokeWidth="1.4" fill="none" opacity=".7" />
      <g transform="translate(70 88) rotate(30)">
        <rect width="8" height="20" rx="2" fill="#d6102a" {...S} />
        <rect y="18" width="8" height="8" fill="#bbb" stroke={INK} />
      </g>
    </g>
  ),

  // 邪恶女巫：扫帚上的绿脸与水晶球
  witch: () => (
    <g>
      <path d="M0 96 L100 40" stroke="#4a2a14" strokeWidth="4" />
      <path d="M72 46 L98 28 L100 56 Z" fill="#c9a23a" stroke={INK} strokeWidth="1.2" />
      <path d="M78 44 L96 36 M80 50 L98 46" stroke="#6a4a14" />
      <path d="M12 121 Q12 90 34 84 L66 84 Q88 90 88 121Z" fill="#0b0b10" {...S} />
      <path d="M44 84 Q50 74 56 84Z" fill="#6aa83a" stroke={INK} />
      <path d="M34 50 Q34 30 50 30 Q66 30 66 50 Q66 70 54 76 L46 76 Q34 70 34 50Z" fill="#7ab83a" {...S} />
      <path d="M50 30 Q66 30 66 50 Q66 70 54 76Z" fill="#000" opacity=".22" />
      <path d="M12 32 Q50 40 88 32 Q86 38 66 36 L34 36 Q16 38 12 32Z" fill="#0b0b10" {...S} />
      <path d="M32 34 Q36 6 54 -4 Q50 10 66 34Z" fill="#0b0b10" {...S} />
      <path d="M32 30 H66" stroke="#6a3a9a" strokeWidth="3" />
      <path d="M38 46 L47 49 M62 46 L53 49" stroke={INK} strokeWidth="2" />
      <ellipse cx="43" cy="50" rx="3.4" ry="2.2" fill="#f6ee8a" stroke={INK} />
      <ellipse cx="57" cy="50" rx="3.4" ry="2.2" fill="#f6ee8a" stroke={INK} />
      <path d="M50 50 Q46 60 52 62 Q48 64 50 66" stroke="#4a8a1a" strokeWidth="2" fill="none" />
      <circle cx="58" cy="62" r="1.6" fill="#2a3a10" />
      <path d="M42 68 Q50 72 58 68 Q50 78 42 68Z" fill="#3a0a14" stroke={INK} strokeWidth="1" />
      <path d="M44 69 l2 3 l2 -3" fill="#e8e0b0" />
      <g transform="translate(70 98)">
        <circle r="13" fill="#a8d8ff" fillOpacity=".5" stroke="#e8f6ff" strokeWidth="1.6" />
        <path d="M-6 -4 Q0 -10 6 -4" stroke="#fff" strokeWidth="1.6" fill="none" />
        {/* 水晶球里显影的是 Sailor（原作名场面） */}
        <circle cx="0" cy="1" r="5.4" fill="#d8b090" stroke="#5a3a2a" strokeWidth=".8" />
        <path d="M-5.4 -1 Q-5 -6 0 -6 Q5 -6 5.4 -1 Q3 -4 0 -3.6 Q-3 -4 -5.4 -1Z" fill="#2a2018" />
        <circle cx="-2" cy="1" r=".9" fill="#2a2018" />
        <circle cx="2" cy="1" r=".9" fill="#2a2018" />
        <path d="M-1.6 4 Q0 5 1.6 4" stroke="#7a4a3a" strokeWidth=".8" fill="none" />
        <path d="M-8 12 H8 L6 18 H-6Z" fill="#6a4a14" stroke={INK} />
      </g>
    </g>
  ),
};
