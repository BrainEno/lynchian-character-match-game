import { INK, S, Eyes, Bust, Neck, Steam, spikeD, type Art } from './kit';

export const tp1: Record<string, Art> = {
  // 戴尔·库珀：向上凝视的眼睛 + 冒热气的咖啡
  cooper: () => (
    <g>
      <Bust fill="#0f0f14" w={40} />
      <path d="M40 78 L50 112 L60 78 L55 75 L50 82 L45 75Z" fill="#f2efe6" {...S} />
      <path d="M48 82 L52 82 L53.5 106 L50 112 L46.5 106Z" fill="#0b0b0b" />
      <Neck fill="#d6b392" y={62} />
      <path d="M34 44 Q34 24 50 24 Q66 24 66 44 Q66 67 50 71 Q34 67 34 44Z" fill="#ecd0b0" {...S} />
      <path d="M50 24 Q66 24 66 44 Q66 67 50 71Z" fill="#000" opacity=".22" />
      <path d="M31 44 Q25 14 52 14 Q78 15 69 44 Q66 30 58 28 Q47 23 40 30 Q34 34 31 44Z" fill="#1d130f" {...S} />
      <path d="M38 22 Q50 16 62 22" stroke="#6b4a3a" strokeWidth="1.2" fill="none" />
      <Eyes y={45} dx={8} py={-1.3} pr={1.5} />
      <path d="M40 40 Q44 37 47 40 M53 40 Q56 37 60 40" stroke={INK} strokeWidth="1.3" fill="none" />
      <path d="M44 60 Q50 63 56 59" stroke="#7a3a30" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M50 46 L48 54 L52 54" stroke="#9a7a60" fill="none" />
      <g transform="translate(68 92)">
        <ellipse cx="9" cy="0" rx="9" ry="2.6" fill="#2a1408" stroke={INK} />
        <path d="M0 0 H18 V9 Q18 19 9 19 Q0 19 0 9Z" fill="#f4f1ea" {...S} />
        <path d="M18 3 Q27 3 25 10 Q23 15 18 13" stroke={INK} strokeWidth="2" fill="none" />
        <path d="M3 6 V13" stroke="#fff" strokeWidth="2" opacity=".7" />
      </g>
      <Steam x={77} y={88} />
      <Steam x={83} y={86} o={0.35} />
    </g>
  ),

  // 劳拉·帕尔默：塑料裹尸 + 蓝唇
  laura: () => (
    <g>
      <Bust fill="#2f3b4a" w={36} />
      <Neck fill="#9fb0b8" y={62} />
      <path d="M35 46 Q35 24 50 24 Q65 24 65 46 Q65 68 50 72 Q35 68 35 46Z" fill="#bccbd0" {...S} />
      <path d="M32 50 Q28 18 50 17 Q72 18 68 50 Q70 70 66 90 M32 50 Q30 70 34 92" fill="#241a1c" stroke={INK} strokeWidth="1.2" />
      <path d="M36 40 Q50 24 64 40 Q60 30 50 29 Q40 30 36 40Z" fill="#241a1c" />
      <path d="M40 46 Q44 49 48 46 M52 46 Q56 49 60 46" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M43 60 Q50 57 57 60 Q50 66 43 60Z" fill="#2b5b9c" stroke={INK} strokeWidth="1" />
      <path d="M36 54 Q38 58 37 62" stroke="#6f8a9a" fill="none" />
      <path d="M46 84 l4 4 l4 -4 q2 -3 -1 -5 l-3 3 l-3 -3 q-3 2 -1 5Z" fill="#d9b95a" stroke={INK} strokeWidth=".8" />
      <path d="M16 119 Q2 64 26 32 Q50 2 76 32 Q98 64 84 119Z" fill="#d4ecff" fillOpacity=".3" stroke="#eef8ff" strokeWidth="1.4" />
      <path d="M26 40 Q16 70 24 110 M70 30 Q90 60 80 100 M34 22 Q50 12 62 20 M50 74 L36 118 M52 76 L66 116" stroke="#fff" strokeOpacity=".7" strokeWidth="1" fill="none" />
      <path d="M22 60 Q20 80 26 98" stroke="#fff" strokeWidth="3" strokeOpacity=".5" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={20 + i * 15} cy={104 + (i % 2) * 8} r="1.6" fill="#cfe9ff" opacity=".7" />
      ))}
    </g>
  ),

  // 鲍勃：乱发 + 暴突的双眼 + 满口獠牙
  bob: () => (
    <g>
      <path d={spikeD(50, 48, 18, 42, 22, 3.1, Math.PI * 0.62, Math.PI * 2.38)} fill="#8f8f8a" stroke={INK} strokeWidth="1.2" />
      <path d="M12 121 Q14 84 36 78 L64 78 Q86 84 88 121Z" fill="#2d4f86" {...S} />
      <path d="M36 78 L50 96 L64 78 L58 76 L50 84 L42 76Z" fill="#c9c3b4" {...S} />
      <path d="M24 100 H34 M66 100 H76 M30 110 H38" stroke="#cfd8e8" strokeOpacity=".5" />
      <Neck fill="#b69882" y={64} h={16} />
      <path d="M33 44 Q33 25 50 25 Q67 25 67 44 Q67 68 50 72 Q33 68 33 44Z" fill="#d1b19a" {...S} />
      <path d="M50 25 Q67 25 67 44 Q67 68 50 72Z" fill="#7a1d0a" opacity=".35" />
      <path d="M36 36 Q43 30 48 38 M64 36 Q57 30 52 38" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="42" cy="43" r="5.2" fill="#fff" {...S} />
      <circle cx="58" cy="43" r="5.2" fill="#fff" {...S} />
      <circle cx="42.6" cy="43.6" r="1.4" fill={INK} />
      <circle cx="57.4" cy="43.6" r="1.4" fill={INK} />
      <path d="M38 58 Q50 54 62 58 Q58 70 50 69 Q42 70 38 58Z" fill="#1a0505" {...S} />
      <path d="M40 58.5 l2 5 l2.4 -5 M45 58 l2.5 6 l2.5 -6 M51 58 l2.5 6 l2.5 -6 M57 58.5 l2.5 5 l1.5 -4" fill="#f2efe0" stroke={INK} strokeWidth=".6" />
      <path d="M50 46 L46 55 L54 55Z" fill="#a98a74" stroke={INK} strokeWidth=".9" />
    </g>
  ),

  // 来自异地的人：倒放般的红衣小人，三重残影
  mfap: () => {
    const fig = (o: number, dx: number) => (
      <g opacity={o} transform={`translate(${dx} 0)`}>
        <ellipse cx="50" cy="100" rx="22" ry="3.5" fill="#000" opacity=".5" />
        <path d="M42 70 L38 98 H46 L50 84 L54 98 H62 L58 70Z" fill="#c4141c" {...S} />
        <path d="M43 62 Q36 66 34 76 L40 78 L44 70 M57 62 Q66 52 70 42 L74 44 Q72 58 62 70Z" fill="#c4141c" {...S} />
        <path d="M36 98 H48 V102 H34Z M52 98 H64 V102 H54Z" fill="#111" />
        <circle cx="72" cy="40" r="2.2" fill="#e9cdb0" {...S} />
        <path d="M42 60 H58 V72 H42Z" fill="#c4141c" {...S} />
        <path d="M46 62 L50 72 L54 62" fill="#f1ede0" stroke={INK} strokeWidth=".8" />
        <path d="M42 46 Q42 36 50 36 Q58 36 58 46 Q58 58 50 60 Q42 58 42 46Z" fill="#ead2b8" {...S} />
        <path d="M41 44 Q40 32 50 32 Q60 32 59 44 Q56 38 50 38 Q44 38 41 44Z" fill="#2b2523" {...S} />
        <path d="M45 46 H48 M52 46 H55" stroke={INK} strokeWidth="1.4" />
        <path d="M46 54 Q50 52 54 55" stroke="#7a2a22" strokeWidth="1.2" fill="none" />
      </g>
    );
    return (
      <g>
        {fig(0.22, -14)}
        {fig(0.3, 12)}
        {fig(1, 0)}
        <path d="M14 30 q4 -4 8 0 M80 74 q4 -4 8 0 M10 60 q3 -3 6 0" stroke="#ff5a4a" strokeWidth="1.5" fill="none" />
      </g>
    );
  },

  // 木头女士：圆框眼镜 + 抱着原木
  loglady: () => (
    <g>
      <Bust fill="#2c3a2c" w={38} y={80} />
      <path d="M20 100 H80 M20 110 H80 M30 84 V121 M46 84 V121 M62 84 V121 M74 90 V121" stroke="#7a3a2a" strokeOpacity=".5" />
      <Neck fill="#d9b9a0" y={62} />
      <circle cx="30" cy="34" r="7" fill="#b8b4ae" {...S} />
      <circle cx="70" cy="34" r="7" fill="#b8b4ae" {...S} />
      <path d="M32 46 Q32 24 50 24 Q68 24 68 46 Q68 66 50 70 Q32 66 32 46Z" fill="#e9cfb4" {...S} />
      <path d="M31 42 Q32 20 50 19 Q68 20 69 42 Q60 28 50 28 Q40 28 31 42Z" fill="#bdb9b2" {...S} />
      <circle cx="41" cy="45" r="9" fill="#cde5e6" fillOpacity=".4" stroke={INK} strokeWidth="2.6" />
      <circle cx="59" cy="45" r="9" fill="#cde5e6" fillOpacity=".4" stroke={INK} strokeWidth="2.6" />
      <path d="M50 45 H50" stroke={INK} strokeWidth="2.6" />
      <circle cx="41" cy="45" r="1.8" fill={INK} />
      <circle cx="59" cy="45" r="1.8" fill={INK} />
      <path d="M36 56 Q38 58 36 60 M64 56 Q62 58 64 60 M42 64 Q50 66 58 63" stroke="#8a6a58" fill="none" />
      <path d="M45 62 Q50 60 55 62" stroke="#8a3a38" strokeWidth="1.4" fill="none" />
      <g transform="rotate(-14 50 100)">
        <rect x="4" y="90" width="82" height="24" rx="4" fill="#6b3f1f" {...S} />
        <path d="M10 94 V110 M20 92 V112 M34 94 V110 M48 92 V112 M62 94 V110 M74 92 V112" stroke="#3b210f" strokeWidth="1.3" />
        <ellipse cx="86" cy="102" rx="8" ry="12" fill="#d8a96a" {...S} />
        <ellipse cx="86" cy="102" rx="5.5" ry="8.5" fill="none" stroke="#8a5a2a" />
        <ellipse cx="86" cy="102" rx="3" ry="5" fill="none" stroke="#8a5a2a" />
        <circle cx="86" cy="102" r="1" fill="#8a5a2a" />
      </g>
      <path d="M12 96 Q30 84 56 98 L52 108 Q32 98 14 108Z" fill="#2c3a2c" {...S} />
    </g>
  ),

  // 奥黛丽：唱片光环 + 打结的樱桃梗
  audrey: () => (
    <g>
      <circle cx="50" cy="52" r="42" fill="#0e0e12" {...S} />
      {[38, 32, 26, 20].map((r) => (
        <circle key={r} cx="50" cy="52" r={r} fill="none" stroke="#fff" strokeOpacity=".16" />
      ))}
      <path d="M20 30 A36 36 0 0 1 50 16" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Bust fill="#2e3a55" w={34} y={82} />
      <path d="M40 82 Q50 92 60 82" fill="none" stroke="#fff" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={42 + i * 4} cy={88 + Math.abs(2 - i) * 1.2} r="1.4" fill="#f7efe4" />
      ))}
      <Neck fill="#ecd4c0" y={62} h={22} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 66 50 70 Q33 66 33 46Z" fill="#f1dccb" {...S} />
      <path d="M28 66 Q22 22 50 18 Q80 22 72 66 Q70 46 66 40 Q58 30 48 30 Q40 32 34 42 Q30 52 28 66Z" fill="#150f13" {...S} />
      <path d="M36 26 Q50 18 62 26" stroke="#8f8aa0" strokeWidth="1.4" fill="none" />
      {/* 标志性的蓝色发带 */}
      <path d="M62 22 Q68 16 74 20 Q70 25 64 26 Q68 30 73 32 Q66 34 61 29Z" fill="#2a4a9c" {...S} />
      <path d="M61 29 Q57 34 58 40 M64 26 Q62 32 64 37" stroke="#2a4a9c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M38 41 Q42 37 47 40 M53 40 Q58 37 62 41" stroke={INK} strokeWidth="1.8" fill="none" />
      <Eyes y={46} dx={8} rx={3} ry={2.1} pr={1.4} />
      <path d="M42 59 Q46 56 50 58 Q54 56 58 59 Q50 65 42 59Z" fill="#c8102e" {...S} />
      <path d="M50 62 Q58 70 64 64 Q60 60 56 66 M64 64 q4 -5 1 -8" stroke="#3f8a3a" strokeWidth="1.2" fill="none" />
      <circle cx="64" cy="55" r="3" fill="#c8102e" stroke={INK} strokeWidth=".8" />
    </g>
  ),

  // 巨人：从画面外垂下的长脸 + 金色光球
  giant: () => (
    <g>
      <path d="M10 121 L16 88 Q24 80 36 78 L64 78 Q76 80 84 88 L90 121Z" fill="#0b0b0f" {...S} />
      <path d="M40 78 L50 108 L60 78Z" fill="#f2efe6" {...S} />
      {/* 原剧标志性的红色领结 */}
      <path d="M42 86 L50 90 L42 94 Z M58 86 L50 90 L58 94 Z" fill="#c8102e" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <circle cx="50" cy="90" r="2.4" fill="#8a0a20" stroke={INK} strokeWidth=".8" />
      <path d="M40 -6 Q36 40 42 66 Q50 82 58 66 Q64 40 60 -6Z" fill="#cdbba6" {...S} />
      <path d="M50 -6 H60 Q64 40 58 66 Q54 76 50 80Z" fill="#000" opacity=".25" />
      <path d="M36 28 Q32 30 33 40 Q36 42 39 38 M64 28 Q68 30 67 40 Q64 42 61 38" fill="#cdbba6" {...S} />
      <path d="M39 14 Q50 22 61 14" stroke="#000" strokeWidth="3.6" fill="none" opacity=".75" />
      <ellipse cx="45" cy="26" rx="3.4" ry="2" fill="#f2efe6" stroke={INK} />
      <ellipse cx="55" cy="26" rx="3.4" ry="2" fill="#f2efe6" stroke={INK} />
      <circle cx="45" cy="25" r="1.1" fill={INK} />
      <circle cx="55" cy="25" r="1.1" fill={INK} />
      <path d="M50 28 L47 54 L53 54" fill="none" stroke="#7d6a58" strokeWidth="1.2" />
      <path d="M44 62 Q50 64 56 62" stroke="#4a2a24" strokeWidth="1.6" fill="none" />
      {/* 原剧版巨人是光头——去掉发缕，只留顶部高光 */}
      <path d="M42 0 Q50 -4 58 0" stroke="#e8e4da" strokeOpacity=".35" strokeWidth="1.6" fill="none" />
      <circle cx="82" cy="102" r="20" fill="#ffd24a" opacity=".2" />
      <circle cx="82" cy="102" r="11" fill="#ffd24a" opacity=".5" />
      <circle cx="82" cy="102" r="6" fill="#fff3b0" stroke="#fff" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M82 102 L${82 + Math.cos(i * 0.785) * 22} ${102 + Math.sin(i * 0.785) * 22}`} stroke="#ffe27a" strokeOpacity=".5" />
      ))}
    </g>
  ),

  // 独臂人：空袖管、刺青的手臂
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
        {/* MOM 刺青：路径描边实现，任何渲染环境都不会缺字体 */}
        <path d="M15.5 39.5 V33 L17.5 36.4 L19.5 33 V39.5" stroke="#9a1c1f" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="22.3" cy="36.4" rx="1.9" ry="3.1" stroke="#9a1c1f" strokeWidth="1.3" fill="none" />
        <path d="M25 39.5 V33 L27 36.4 L29 33 V39.5" stroke="#9a1c1f" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M35 46 Q35 26 50 26 Q65 26 65 46 Q65 67 50 71 Q35 67 35 46Z" fill="#d1ad94" {...S} />
      {/* 向后梳的灰白发——原作的 Mike 不戴帽子 */}
      <path d="M33 46 Q31 22 50 20 Q69 22 67 46 Q65 35 60 31 Q52 26 43 30 Q36 35 33 46Z" fill="#8d857a" {...S} />
      <path d="M39 27 Q50 23 61 28 M37 33 Q50 28 63 34" stroke="#6a635a" strokeWidth="1.2" fill="none" />
      <Eyes y={47} dx={7.5} rx={3} ry={1.8} pr={1.2} />
      <path d="M38 62 Q44 70 50 68 Q58 70 62 62 Q56 64 50 63 Q44 64 38 62Z" fill="#a8a29a" opacity=".85" stroke={INK} strokeWidth=".8" />
      <path d="M44 58 Q50 56 56 58" stroke="#6a3a30" strokeWidth="1.4" fill="none" />
      <path d="M40 50 L38 54 M60 50 L62 54" stroke="#8a6a58" />
    </g>
  ),

  // 娜蒂·赫尔利：眼罩 + 无声窗帘杆
  nadine: () => (
    <g>
      <Bust fill="#86b5d8" w={36} y={80} />
      <path d="M36 80 Q50 92 64 80" fill="#fff" {...S} />
      <Neck fill="#e8c9b0" y={62} />
      <path d="M32 46 Q30 22 50 22 Q70 22 68 46 Q68 66 50 70 Q32 66 32 46Z" fill="#efd3ba" {...S} />
      <path d="M28 52 Q24 18 50 16 Q76 18 72 52 Q72 32 62 28 Q52 36 38 30 Q30 34 28 52Z" fill="#6b4630" {...S} />
      <path d="M72 44 Q80 46 78 56 Q74 54 72 52" fill="#6b4630" {...S} />
      <path d="M31 36 L70 52" stroke={INK} strokeWidth="1.6" />
      <path d="M37 40 Q44 36 50 41 Q50 52 44 53 Q37 52 37 40Z" fill="#0c0c0c" {...S} />
      <ellipse cx="58" cy="46" rx="3.2" ry="2.4" fill="#fff" stroke={INK} />
      <circle cx="58.4" cy="46" r="1.3" fill={INK} />
      <path d="M40 60 Q50 70 62 58 Q50 64 40 60Z" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <path d="M42 60 Q50 66 60 59" stroke="#c0394a" strokeWidth="1.5" fill="none" />
      <g stroke={INK} strokeWidth="1.4">
        <path d="M2 96 L98 56" stroke="#9aa0a6" strokeWidth="3.4" />
        <path d="M2 108 L98 68" stroke="#7c8288" strokeWidth="3.4" />
        <circle cx="4" cy="96" r="4" fill="#d3a93a" />
        <circle cx="96" cy="56" r="4" fill="#d3a93a" />
        <circle cx="4" cy="108" r="4" fill="#d3a93a" />
        <circle cx="96" cy="68" r="4" fill="#d3a93a" />
      </g>
      <path d="M24 86 Q38 92 46 96 M60 84 Q70 78 80 74" stroke="#e8c9b0" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 雅各比医生：红蓝3D镜片 + 镀金铲子 + 夏威夷衬衫
  jacoby: () => (
    <g>
      <Bust fill="#2f7a6a" w={40} y={78} />
      {[[24, 96], [38, 108], [60, 100], [74, 112], [30, 86], [68, 88]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill={i % 2 ? '#ffb23a' : '#ff5a8a'} />
          <path d={`M${x} ${y} l6 -4 l-2 7Z`} fill="#bfe8a0" />
        </g>
      ))}
      <Neck fill="#d7b79c" y={62} />
      <path d="M30 44 Q28 18 50 18 Q72 18 70 44 Q68 22 50 24 Q32 22 30 44Z" fill="#8f8a84" {...S} />
      <path d="M25 38 Q18 28 26 20 Q32 14 36 22 M75 38 Q82 28 74 20 Q68 14 64 22" fill="#8f8a84" {...S} />
      <path d="M34 44 Q34 26 50 26 Q66 26 66 44 Q66 68 50 72 Q34 68 34 44Z" fill="#e3c7ac" {...S} />
      <path d="M36 56 Q40 74 50 75 Q60 74 64 56 Q58 62 50 60 Q42 62 36 56Z" fill="#777" {...S} />
      <path d="M44 62 Q50 60 56 62" stroke={INK} strokeWidth="1.4" fill="none" />
      <rect x="35" y="39" width="14" height="11" rx="3" fill="#e0242c" fillOpacity=".75" stroke={INK} strokeWidth="2" />
      <rect x="51" y="39" width="14" height="11" rx="3" fill="#2a5be0" fillOpacity=".75" stroke={INK} strokeWidth="2" />
      <path d="M49 43 H51" stroke={INK} strokeWidth="2" />
      <path d="M38 41 l4 0 M54 41 l4 0" stroke="#fff" strokeOpacity=".8" strokeWidth="1.6" />
      <g transform="rotate(24 86 92)">
        <rect x="84.5" y="46" width="3" height="52" fill="#d1a62e" {...S} />
        <path d="M78 96 L96 96 Q98 116 87 120 Q76 116 78 96Z" fill="#f0c43a" {...S} />
        <path d="M82 99 Q81 110 85 115" stroke="#fff6c0" strokeWidth="2" fill="none" />
      </g>
    </g>
  ),

  // C先生：黑瞳 + 破碎的倒影
  mrc: () => (
    <g>
      <g opacity=".3" transform="translate(-13 4) scale(1.02)">
        <path d="M34 46 Q34 24 50 24 Q66 24 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#9aa" />
        <path d="M14 121 Q14 84 36 78 H64 Q86 84 86 121Z" fill="#888" />
      </g>
      <path d="M12 121 Q12 84 36 78 L64 78 Q88 84 88 121Z" fill="#17171c" {...S} />
      <path d="M36 78 L50 104 L64 78 L56 76 L50 84 L44 76Z" fill="#0a0a0a" stroke="#555" strokeWidth="1" />
      <path d="M22 100 L40 92 M60 92 L78 100" stroke="#444" strokeWidth="1.2" />
      <Neck fill="#c6b2a4" y={62} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 68 50 72 Q33 68 33 46Z" fill="#d6c4b6" {...S} />
      <path d="M30 56 Q24 20 52 14 Q78 18 70 56 Q70 38 64 30 Q50 22 40 28 Q32 36 30 56Z" fill="#17120f" {...S} />
      <path d="M50 24 L54 34 L49 40 L52 48 L48 56" stroke="#000" strokeWidth="1" fill="none" opacity=".7" />
      <ellipse cx="42" cy="46" rx="4.4" ry="3" fill="#000" stroke={INK} />
      <ellipse cx="58" cy="46" rx="4.4" ry="3" fill="#000" stroke={INK} />
      <circle cx="40.6" cy="45" r="1" fill="#fff" />
      <circle cx="56.6" cy="45" r="1" fill="#fff" />
      <path d="M36 41 L47 43 M64 41 L53 43" stroke={INK} strokeWidth="2" />
      <path d="M42 60 Q50 64 58 59" stroke="#503030" strokeWidth="1.6" fill="none" />
      <path d="M50 24 Q67 24 67 46 Q67 68 50 72Z" fill="#000" opacity=".28" />
    </g>
  ),

  // 道吉·琼斯：茫然 + 金币雨
  dougie: () => (
    <g>
      {[[14, 20], [86, 28], [20, 62], [84, 64], [10, 96], [90, 100], [30, 14], [72, 12]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="6" fill="#f4c430" {...S} />
          <circle cx={x} cy={y} r="3.4" fill="none" stroke="#a87a10" />
          <path d={`M${x - 3} ${y + 7} v4 M${x + 2} ${y + 8} v5`} stroke="#ffe27a" strokeOpacity=".5" />
        </g>
      ))}
      <Bust fill="#6a5240" w={38} y={80} />
      <path d="M38 80 L50 110 L62 80 L56 78 L50 86 L44 78Z" fill="#e9e6da" {...S} />
      <path d="M48 86 L52 86 L54 106 L50 112 L46 106Z" fill="#b8192a" {...S} />
      <Neck fill="#d1b095" y={62} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#e7cbb0" {...S} />
      <path d="M33 44 Q30 18 52 18 Q72 20 67 44 Q60 28 44 30 Q36 32 33 44Z" fill="#7a5a3a" {...S} />
      <path d="M36 34 Q48 26 60 30" stroke="#a88a62" strokeWidth="1.2" fill="none" />
      <ellipse cx="42" cy="46" rx="4.2" ry="4.6" fill="#fff" {...S} />
      <ellipse cx="58" cy="46" rx="4.2" ry="4.6" fill="#fff" {...S} />
      <circle cx="43.6" cy="47.4" r="1.4" fill={INK} />
      <circle cx="57.4" cy="44.6" r="1.4" fill={INK} />
      <path d="M38 38 Q42 35 46 38 M54 37 Q58 34 62 38" stroke={INK} strokeWidth="1.3" fill="none" />
      <ellipse cx="50" cy="61" rx="3.6" ry="3.2" fill="#3a1010" {...S} />
      <circle cx="78" cy="102" r="7" fill="#f4c430" {...S} />
    </g>
  ),
};
