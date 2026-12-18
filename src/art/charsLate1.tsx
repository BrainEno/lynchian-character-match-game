import { INK, S, Eyes, Bust, Neck, spikeD, type Art } from './kit';

export const late1: Record<string, Art> = {
  /* ---------------- 妖夜慌踪 ---------------- */
  // 弗雷德：萨克斯 + 面孔被横向撕裂
  fred: () => {
    const head = (
      <g>
        <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#d7bba6" {...S} />
        <path d="M31 46 Q26 12 52 12 Q76 14 69 46 Q66 28 52 26 Q38 26 31 46Z" fill="#0f0c0c" {...S} />
        <path d="M36 40 L47 43 M64 40 L53 43" stroke={INK} strokeWidth="2.4" />
        <Eyes y={46} dx={8} rx={3} ry={2} pr={1.5} />
        <path d="M42 62 Q50 58 58 62" stroke="#5a2a2a" strokeWidth="1.8" fill="none" />
        <path d="M50 48 L48 56 L52 56" stroke="#8a6a58" fill="none" />
      </g>
    );
    return (
      <g>
        <Bust fill="#1c1c22" w={38} y={80} />
        <path d="M38 80 L50 98 L62 80Z" fill="#e8e4d8" {...S} />
        <Neck fill="#b89c88" y={62} />
        <clipPath id="lh-a">
          <rect x="0" y="0" width="100" height="40" />
        </clipPath>
        <clipPath id="lh-b">
          <rect x="0" y="40" width="100" height="12" />
        </clipPath>
        <clipPath id="lh-c">
          <rect x="0" y="52" width="100" height="30" />
        </clipPath>
        <g clipPath="url(#lh-a)">{head}</g>
        <g clipPath="url(#lh-b)" transform="translate(9 0)">{head}</g>
        <g clipPath="url(#lh-c)" transform="translate(-6 0)">{head}</g>
        <path d="M2 41 H98 M0 52 H100" stroke="#e8f0ff" strokeOpacity=".5" strokeWidth=".8" />
        <rect x="70" y="40" width="26" height="1.4" fill="#9ad4ff" opacity=".8" />
        <rect x="4" y="52" width="30" height="1.4" fill="#ff5a8a" opacity=".8" />
        <path d="M60 108 Q74 84 88 82 Q94 80 92 74" stroke="#e0b030" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M60 108 Q74 84 88 82" stroke="#fff3a0" strokeWidth="1.6" fill="none" strokeOpacity=".8" />
        <path d="M86 70 Q96 66 98 78 L90 80Z" fill="#e0b030" {...S} />
        <circle cx="68" cy="94" r="1.8" fill="#8a6a14" />
        <circle cx="74" cy="88" r="1.8" fill="#8a6a14" />
      </g>
    );
  },

  // 蕾妮／爱丽丝：一分为二的两个女人
  renee: () => (
    <g>
      <Bust fill="#1a1a1e" w={36} y={80} />
      <clipPath id="rn-l">
        <rect x="0" y="0" width="50" height="121" />
      </clipPath>
      <clipPath id="rn-r">
        <rect x="50" y="0" width="50" height="121" />
      </clipPath>
      <Neck fill="#ead2bc" y={62} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 67 50 71 Q33 67 33 46Z" fill="#f2dcc8" {...S} />
      <g clipPath="url(#rn-l)">
        <path d="M28 70 Q16 14 50 12 L50 52 L36 50 Q34 62 36 78Z" fill="#0b0a0e" {...S} />
        <path d="M33 44 Q36 24 50 24 V34 Q40 30 33 44Z" fill="#0b0a0e" {...S} />
      </g>
      <g clipPath="url(#rn-r)">
        <path d="M72 78 Q86 18 50 12 L50 52 L64 50 Q66 62 64 78Z" fill="#f2d870" {...S} />
        <path d="M67 44 Q64 24 50 24 V34 Q60 30 67 44Z" fill="#f2d870" {...S} />
        <path d="M50 70 Q62 74 70 98 L50 96Z" fill="#c9302a" opacity=".0" />
      </g>
      <path d="M50 10 V121" stroke="#fff" strokeWidth="1" strokeOpacity=".9" />
      <path d="M36 44 Q42 40 48 44 Q42 49 36 44Z" fill="#fff" stroke={INK} />
      <path d="M64 44 Q58 40 52 44 Q58 49 64 44Z" fill="#fff" stroke={INK} />
      <circle cx="42" cy="44" r="1.6" fill={INK} />
      <circle cx="58" cy="44" r="1.6" fill="#3a6a9a" />
      <path d="M34 40 Q40 36 48 40 M66 40 Q60 36 52 40" stroke={INK} strokeWidth="1.8" fill="none" />
      <path d="M42 59 Q46 55 50 58 Q54 55 58 59 Q50 66 42 59Z" fill="#a8102a" {...S} />
      <path d="M52 60 L90 100" stroke="#8a8a8a" strokeWidth="0" />
      <rect x="70" y="92" width="22" height="14" fill="#e8dcc0" {...S} transform="rotate(-8 80 99)" />
      <rect x="74" y="95" width="14" height="8" fill="#222" transform="rotate(-8 80 99)" />
    </g>
  ),

  // 神秘人：惨白面孔 + 手机
  mystery: () => (
    <g>
      <Bust fill="#050507" w={38} y={80} />
      <path d="M40 80 L50 96 L60 80Z" fill="#e0ddd4" {...S} />
      <path d="M48 84 H52 L52 100 H48Z" fill="#050507" />
      <Neck fill="#dcd8d0" y={62} />
      <path d="M34 46 Q34 24 50 24 Q66 24 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#f4f1ea" {...S} />
      <path d="M50 24 Q66 24 66 46 Q66 68 50 72Z" fill="#000" opacity=".18" />
      <path d="M33 42 Q34 18 50 18 Q66 18 67 42 Q60 22 50 30 Q40 22 33 42Z" fill="#0a090c" {...S} />
      <path d="M50 26 L46 30 L50 34 L54 30Z" fill="#0a090c" />
      <path d="M36 38 Q42 33 47 37 M64 38 Q58 33 53 37" stroke={INK} strokeWidth="1.6" fill="none" />
      <ellipse cx="42" cy="45" rx="4.4" ry="3.6" fill="#0a0a0c" />
      <ellipse cx="58" cy="45" rx="4.4" ry="3.6" fill="#0a0a0c" />
      <circle cx="41" cy="44" r="1" fill="#fff" />
      <circle cx="57" cy="44" r="1" fill="#fff" />
      <path d="M38 58 Q50 70 62 58 Q50 62 38 58Z" fill="#1a0505" {...S} />
      <path d="M40 59 Q50 64 60 59" stroke="#f4f1ea" strokeWidth="1.8" fill="none" />
      <path d="M36 62 Q34 56 36 52 M64 62 Q66 56 64 52" stroke="#c8c4bc" fill="none" />
      <g transform="translate(70 36) rotate(12)">
        <rect width="12" height="24" rx="2" fill="#18181c" {...S} />
        <rect x="2" y="3" width="8" height="10" fill="#7ad4ff" opacity=".85" />
        <circle cx="6" cy="19" r="2" fill="#555" />
        <path d="M6 0 V-8" stroke="#aaa" strokeWidth="1.4" />
      </g>
      <path d="M88 46 q6 6 0 14 M92 42 q9 10 0 22" stroke="#ff5a4a" strokeWidth="1.4" fill="none" opacity=".8" />
    </g>
  ),

  // 皮特：车库的机修工 + 扳手
  pete: () => (
    <g>
      <path d="M0 80 H100 V121 H0Z" fill="#14141a" />
      <path d="M8 70 L92 70" stroke="#5a5a62" strokeWidth="4" />
      <Bust fill="#2a4a78" w={38} y={80} />
      <path d="M32 82 L40 121 M68 82 L60 121" stroke="#ffd23a" strokeWidth="2.4" />
      <rect x="38" y="96" width="24" height="12" rx="2" fill="#f0efe4" {...S} />
      <ellipse cx="50" cy="102" rx="7" ry="3" fill="#2a4a78" />
      <path d="M28 106 q4 -2 8 2 M64 94 q6 0 8 6" stroke="#050505" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Neck fill="#dcb090" y={62} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 67 50 71 Q34 67 34 46Z" fill="#e8bd9a" {...S} />
      <path d="M31 44 Q24 8 54 8 Q82 10 69 44 Q64 22 52 22 Q36 22 31 44Z" fill="#1a1210" {...S} />
      <path d="M36 14 Q50 4 66 14" stroke="#6a5a4a" strokeWidth="1.5" fill="none" />
      <Eyes y={46} dx={8} rx={3} ry={2} pr={1.4} />
      <path d="M38 41 L46 42 M62 41 L54 42" stroke="#1a1210" strokeWidth="2" />
      <path d="M43 60 Q50 62 57 59" stroke="#7a3a2a" strokeWidth="1.6" fill="none" />
      <path d="M56 36 q4 2 4 6 M40 54 q2 3 6 2" stroke="#050505" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <g transform="translate(66 78) rotate(30)">
        <rect width="6" height="34" rx="2" fill="#aab0b8" {...S} />
        <path d="M-3 0 Q3 -10 9 0 L6 4 H0Z" fill="#aab0b8" {...S} />
      </g>
    </g>
  ),

  // 艾迪先生：后视镜里的暴怒
  eddy: () => (
    <g>
      <rect width="100" height="121" fill="#040406" />
      <path d="M50 120 V100" stroke="#333" strokeWidth="6" />
      <rect x="6" y="14" width="88" height="72" rx="14" fill="#18181e" {...S} />
      <rect x="11" y="19" width="78" height="62" rx="10" fill="#2a2e3c" />
      <path d="M14 22 L40 78 M26 20 L66 80" stroke="#fff" strokeOpacity=".1" strokeWidth="6" />
      <path d="M24 82 Q22 58 38 52 L62 52 Q78 58 76 82Z" fill="#6a1a1a" />
      <path d="M38 52 L50 66 L62 52" fill="#e8e0d0" stroke={INK} />
      <path d="M32 40 Q32 26 50 26 Q68 26 68 40 Q70 56 50 62 Q30 56 32 40Z" fill="#c8705a" {...S} />
      <path d="M36 28 Q50 20 64 28" stroke="#3a2a22" strokeWidth="4" fill="none" />
      <path d="M34 34 L47 40 M66 34 L53 40" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="42" cy="42" r="3" fill="#fff" {...S} />
      <circle cx="58" cy="42" r="3" fill="#fff" {...S} />
      <circle cx="42" cy="42.6" r="1.1" fill="#c00" />
      <circle cx="58" cy="42.6" r="1.1" fill="#c00" />
      <path d="M38 52 Q50 46 62 52 Q50 62 38 52Z" fill="#1a0505" {...S} />
      <path d="M40 52 H60" stroke="#f0e8d0" strokeWidth="1.6" />
      {[[30, 34], [70, 32], [34, 54], [66, 54]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q-1 4 0 6`} stroke="#9ad4ff" strokeWidth="1.4" fill="none" />
      ))}
      <circle cx="26" cy="104" r="9" fill="#fff6c0" opacity=".9" />
      <circle cx="74" cy="104" r="9" fill="#fff6c0" opacity=".9" />
      <circle cx="26" cy="104" r="16" fill="#ffd27a" opacity=".2" />
      <circle cx="74" cy="104" r="16" fill="#ffd27a" opacity=".2" />
    </g>
  ),

  /* ---------------- 橡皮头 ---------------- */
  // 亨利：冲天头发，惊恐的黑白人
  henry: () => (
    <g>
      <path d="M14 121 Q16 90 34 84 H66 Q84 90 86 121Z" fill="#242424" {...S} />
      <path d="M36 84 L50 100 L64 84" fill="#e8e8e8" {...S} />
      <path d="M48 90 H52 L52 108 H48Z" fill="#111" />
      <rect x="28" y="96" width="9" height="12" fill="#e8e8e8" stroke={INK} />
      <path d="M31 96 V90 M34 96 V88" stroke="#111" strokeWidth="1.4" />
      <Neck fill="#bdbdbd" y={66} h={18} />
      <path d="M38 6 Q36 -4 40 -10 L46 -6 L50 -12 L54 -6 L60 -10 Q64 -4 62 6 L66 30 L34 30Z" fill="#1c1c1c" {...S} />
      <path d="M36 30 Q34 12 50 6 Q66 12 64 30" fill="#1c1c1c" {...S} />
      <path d="M38 8 L36 -2 M44 4 L44 -10 M52 4 L54 -12 M60 8 L64 -4" stroke="#8a8a8a" strokeWidth="1.2" />
      <path d="M36 44 Q36 26 50 26 Q64 26 64 44 Q64 70 50 74 Q36 70 36 44Z" fill="#dcdcdc" {...S} />
      <path d="M50 26 Q64 26 64 44 Q64 70 50 74Z" fill="#000" opacity=".28" />
      <ellipse cx="43" cy="44" rx="4" ry="5" fill="#fff" {...S} />
      <ellipse cx="57" cy="44" rx="4" ry="5" fill="#fff" {...S} />
      <circle cx="43.4" cy="45" r="1.6" fill={INK} />
      <circle cx="56.6" cy="45" r="1.6" fill={INK} />
      <path d="M37 36 Q43 32 48 36 M52 36 Q57 32 63 36" stroke={INK} strokeWidth="1.6" fill="none" />
      <path d="M44 62 Q50 60 56 63" stroke="#444" strokeWidth="1.6" fill="none" />
      <path d="M40 54 Q42 60 40 68 M60 54 Q58 60 60 68" stroke="#888" fill="none" />
    </g>
  ),

  // 婴儿：绷带包裹的蜥蜴状生物
  baby: () => (
    <g>
      <path d="M22 121 Q10 80 36 64 L64 64 Q90 80 78 121Z" fill="#e8e4dc" {...S} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${16 + i * 4} ${100 - i * 6} Q50 ${84 - i * 4} ${84 - i * 4} ${100 - i * 6}`} stroke="#9a968c" strokeWidth="1.4" fill="none" />
      ))}
      <path d="M40 66 Q36 44 44 30 Q50 16 58 26 Q66 40 60 66Z" fill="#cfcac0" {...S} />
      <path d="M44 66 Q42 50 46 36" stroke="#8a867c" fill="none" />
      <path d="M36 22 Q24 8 38 -2 Q56 -8 68 8 Q76 22 62 36 Q48 40 36 22Z" fill="#d8d3c8" {...S} />
      <path d="M44 4 Q54 -2 64 8" stroke="#fff" strokeWidth="2.4" strokeOpacity=".6" fill="none" />
      <ellipse cx="36" cy="22" rx="4" ry="5" fill="#0c0c0c" />
      <ellipse cx="66" cy="22" rx="4" ry="5" fill="#0c0c0c" />
      <circle cx="35" cy="20" r="1.2" fill="#fff" />
      <circle cx="65" cy="20" r="1.2" fill="#fff" />
      <path d="M46 32 Q52 38 58 32" stroke="#6a665c" strokeWidth="1.6" fill="none" />
      <circle cx="49" cy="26" r=".9" fill="#6a665c" />
      <circle cx="55" cy="26" r=".9" fill="#6a665c" />
      <path d="M36 14 L64 36 M40 4 L68 24 M32 30 L50 14" stroke="#aaa59a" strokeWidth="1.6" />
      <path d="M80 100 q10 -4 14 4 q-8 4 -14 -4Z" fill="#cfcac0" {...S} />
      <path d="M10 106 q-4 -8 4 -10" stroke="#777" strokeWidth="1.6" fill="none" />
      <path d="M52 40 Q56 54 54 66" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
    </g>
  ),

  // 暖气片里的女人：鼓胀的脸颊
  ladyrad: () => (
    <g>
      <rect width="100" height="121" fill="#0a0a0a" />
      <rect x="6" y="6" width="88" height="108" rx="4" fill="#2a2a2a" {...S} />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={10 + i * 10.5} y="10" width="6" height="100" rx="3" fill="#161616" stroke="#555" strokeWidth=".8" />
        </g>
      ))}
      <rect x="22" y="40" width="56" height="62" fill="#050505" />
      <path d="M22 40 Q30 56 22 62 M78 40 Q70 56 78 62" fill="#8a8a8a" opacity=".0" />
      <path d="M22 40 H78 V50 Q70 58 62 50 Q50 60 38 50 Q30 58 22 50Z" fill="#cfcfcf" {...S} />
      <ellipse cx="50" cy="76" rx="22" ry="20" fill="#e0e0e0" {...S} />
      <circle cx="30" cy="80" r="11" fill="#e8e8e8" {...S} />
      <circle cx="70" cy="80" r="11" fill="#e8e8e8" {...S} />
      <path d="M24 74 Q26 68 32 70 M76 74 Q74 68 68 70" stroke="#aaa" fill="none" />
      <path d="M30 62 Q30 50 50 48 Q70 50 70 62 Q58 54 50 58 Q42 54 30 62Z" fill="#2a2a2a" {...S} />
      {[34, 42, 50, 58, 66].map((x, i) => (
        <circle key={i} cx={x} cy={56 - (i % 2) * 2} r="4" fill="#2a2a2a" />
      ))}
      <path d="M38 72 Q42 70 46 72 M54 72 Q58 70 62 72" stroke={INK} strokeWidth="1.6" fill="none" />
      <circle cx="42" cy="73" r="1.6" fill={INK} />
      <circle cx="58" cy="73" r="1.6" fill={INK} />
      <path d="M42 84 Q50 90 58 84 Q50 86 42 84Z" fill="#2a2a2a" {...S} />
      {[[16, 20], [84, 30], [12, 48], [88, 56]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${30 + i * 40})`}>
          <ellipse rx="3" ry="1.8" fill="#eee" />
          <path d="M-3 0 q-5 3 -9 0" stroke="#eee" fill="none" />
        </g>
      ))}
    </g>
  ),

  // 星球上的人：操纵杆与裂开的星球
  planetman: () => (
    <g>
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={(i * 41) % 100} cy={(i * 23) % 110} r=".7" fill="#fff" opacity=".7" />
      ))}
      <circle cx="50" cy="62" r="46" fill="#7a7a7a" {...S} />
      <path d="M14 40 Q50 30 86 40" stroke="#444" strokeWidth="1.4" fill="none" />
      {[[26, 80, 8], [74, 84, 6], [58, 90, 4], [30, 50, 5], [76, 48, 7]].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#4a4a4a" stroke={INK} />
          <path d={`M${x - r} ${y} Q${x} ${y - r * 0.4} ${x + r} ${y}`} stroke="#aaa" strokeWidth=".8" fill="none" />
        </g>
      ))}
      <path d="M52 20 L48 44 L58 54 L46 70 L56 84" stroke="#161616" strokeWidth="2.4" fill="none" />
      <rect x="28" y="52" width="44" height="30" rx="2" fill="#0a0a0a" {...S} />
      <path d="M30 80 L38 60 H62 L70 80Z" fill="#2a2a2a" />
      <ellipse cx="50" cy="56" rx="7" ry="8" fill="#cdcdcd" {...S} />
      <path d="M44 53 H48 M52 53 H56" stroke={INK} strokeWidth="1.6" />
      <path d="M46 61 Q50 63 54 60" stroke="#444" fill="none" />
      <path d="M44 66 L40 80 M56 66 L60 80" stroke="#cdcdcd" strokeWidth="5" strokeLinecap="round" />
      <path d="M34 74 L24 54 M66 74 L76 54" stroke="#888" strokeWidth="3" />
      <circle cx="24" cy="52" r="3" fill="#ddd" {...S} />
      <circle cx="76" cy="52" r="3" fill="#ddd" {...S} />
      <path d="M44 14 Q50 4 56 14" stroke="#ddd" strokeWidth="2" fill="none" opacity=".6" />
    </g>
  ),

  // 玛丽·X：爆炸状的头发与沉重的眼袋
  maryx: () => (
    <g>
      <path d={spikeD(50, 44, 18, 48, 28, 1.9)} fill="#2a2a2a" stroke={INK} strokeWidth="1.2" />
      <path d="M22 121 Q22 92 38 86 H62 Q78 92 78 121Z" fill="#dcdcdc" {...S} />
      <path d="M32 100 H68 M30 110 H70" stroke="#999" fill="none" />
      <Neck fill="#c4c4c4" y={64} h={26} />
      <path d="M36 44 Q36 26 50 26 Q64 26 64 44 Q64 66 50 76 Q36 66 36 44Z" fill="#e4e4e4" {...S} />
      <path d="M50 26 Q64 26 64 44 Q64 66 50 76Z" fill="#000" opacity=".2" />
      <path d="M36 40 Q43 34 48 40 M52 40 Q57 34 64 40" stroke={INK} strokeWidth="2.4" fill="none" />
      <ellipse cx="43" cy="45" rx="3.8" ry="2.4" fill="#fff" stroke={INK} />
      <ellipse cx="57" cy="45" rx="3.8" ry="2.4" fill="#fff" stroke={INK} />
      <circle cx="43" cy="45.4" r="1.4" fill={INK} />
      <circle cx="57" cy="45.4" r="1.4" fill={INK} />
      <path d="M38 50 Q43 55 48 50 M52 50 Q57 55 62 50" stroke="#555" strokeWidth="1.8" fill="none" />
      <path d="M50 46 L48 56 L52 56" stroke="#777" fill="none" />
      <path d="M44 66 Q50 62 56 66 Q50 69 44 66Z" fill="#444" />
      <path d="M44 66 H56" stroke={INK} strokeWidth="1" />
    </g>
  ),

  /* ---------------- 象人 ---------------- */
  // 约翰·梅里克：风帽与纸教堂
  merrick: () => (
    <g>
      <path d="M12 121 Q12 78 34 70 H66 Q88 78 88 121Z" fill="#6a5a46" {...S} />
      <path d="M26 100 H74 M24 110 H76" stroke="#3a2a1a" strokeOpacity=".5" />
      <path d="M30 72 Q10 52 22 28 Q30 8 52 8 Q82 8 86 36 Q88 56 70 72Z" fill="#8a7a62" {...S} />
      <path d="M52 8 Q40 40 46 72 M66 14 Q60 40 66 72" stroke="#4a3a26" fill="none" strokeWidth="1.4" />
      <path d="M24 30 Q20 44 28 56" stroke="#4a3a26" fill="none" />
      {/* 颅形右上隆起（象人的真实畸形）+ 温和的面容：右眼略大略低 */}
      <path d="M64 14 Q84 14 84 38 Q82 54 70 60" fill="#a89a80" opacity=".6" />
      <path d="M45 36 Q45 26 54 25 Q64 26 64 38 Q64 52 55 56 Q46 52 45 36Z" fill="#d8b89e" {...S} />
      <path d="M47 33 Q51 30 55 33 M57 36 Q61 33 64 36" stroke="#6a4a3a" strokeWidth="1.2" fill="none" />
      <ellipse cx="51" cy="38" rx="2.3" ry="1.9" fill="#f4efe6" stroke={INK} strokeWidth=".8" />
      <circle cx="51" cy="38.4" r="1" fill="#1a1a1a" />
      <ellipse cx="60.5" cy="42" rx="2.8" ry="2.3" fill="#f4efe6" stroke={INK} strokeWidth=".8" />
      <circle cx="60.5" cy="42.4" r="1.2" fill="#1a1a1a" />
      <path d="M52 50 Q56 52 61 49" stroke="#8a5a4a" strokeWidth="1.2" fill="none" />
      <path d="M32 72 L68 72" stroke="#3a2a1a" strokeWidth="2.6" />
      <path d="M12 121 V104 L18 96 V88 L22 80 L26 88 V96 L32 104 V121Z" fill="#e8e0cc" {...S} />
      <path d="M50 121 V100 L56 92 V82 L60 72 L64 82 V92 L70 100 V121Z" fill="#d8cfb8" {...S} />
      <path d="M22 80 V70 M60 72 V62" stroke={INK} strokeWidth="1.4" />
      <path d="M16 104 H28 M54 100 H66" stroke="#9a8a68" />
      <circle cx="22" cy="90" r="2" fill="#2a2a2a" />
    </g>
  ),

  // 特雷弗斯医生：礼帽、络腮胡与煤气灯
  treves: () => (
    <g>
      <Bust fill="#16161a" w={40} y={78} />
      <path d="M40 78 L50 94 L60 78Z" fill="#f2efe6" {...S} />
      <path d="M44 78 L50 84 L56 78" fill="#111" />
      <path d="M26 100 H40" stroke="#555" />
      <Neck fill="#d8b89e" y={62} />
      <path d="M35 46 Q35 28 50 28 Q65 28 65 46 Q65 66 50 70 Q35 66 35 46Z" fill="#e6c8ae" {...S} />
      <path d="M33 44 Q30 58 36 66 Q40 56 38 44Z M67 44 Q70 58 64 66 Q60 56 62 44Z" fill="#8a8480" {...S} />
      <path d="M38 62 Q50 58 62 62 Q56 68 50 66 Q44 68 38 62Z" fill="#8a8480" {...S} />
      <path d="M36 42 L47 44 M64 42 L53 44" stroke="#6a6460" strokeWidth="2" />
      <circle cx="43" cy="47" r="4.6" fill="#cde5e6" fillOpacity=".4" stroke={INK} strokeWidth="1.2" />
      <circle cx="57" cy="47" r="4.6" fill="#cde5e6" fillOpacity=".4" stroke={INK} strokeWidth="1.2" />
      <path d="M47.6 47 H52.4 M61.6 47 L72 40" stroke={INK} strokeWidth="1.2" />
      <circle cx="43.4" cy="47.4" r="1.2" fill={INK} />
      <circle cx="57.4" cy="47.4" r="1.2" fill={INK} />
      <path d="M30 32 H70 L68 28 H32Z" fill="#050507" {...S} />
      <rect x="35" y="2" width="30" height="28" rx="3" fill="#0c0c10" {...S} />
      <rect x="35" y="22" width="30" height="5" fill="#2a2a34" />
      <path d="M40 6 V20" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
      <path d="M80 72 V121" stroke="#4a3a22" strokeWidth="3" />
      <circle cx="80" cy="70" r="4" fill="#d8b24a" {...S} />
    </g>
  ),

  // 拜茨：酒瓶、手杖与酒糟鼻
  bytes: () => (
    <g>
      <Bust fill="#3a3028" w={40} y={78} />
      <path d="M36 78 L50 96 L64 78" fill="#c8c0a8" {...S} />
      <path d="M44 84 Q50 88 56 84" stroke="#a31d1d" strokeWidth="3" fill="none" />
      <Neck fill="#c89a82" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#d4a68a" {...S} />
      <path d="M33 44 Q28 60 34 70 Q38 58 36 44Z M67 44 Q72 60 66 70 Q62 58 64 44Z" fill="#4a3a30" {...S} />
      <path d="M36 62 Q50 56 64 62 Q60 68 50 66 Q40 68 36 62Z" fill="#4a3a30" {...S} />
      <path d="M36 40 L47 44 M64 40 L53 44" stroke="#2a1a14" strokeWidth="2.6" />
      <ellipse cx="43" cy="47" rx="3.2" ry="1.8" fill="#f0d8c8" stroke={INK} />
      <ellipse cx="57" cy="47" rx="3.2" ry="1.8" fill="#f0d8c8" stroke={INK} />
      <circle cx="43" cy="47.4" r="1" fill="#a01010" />
      <circle cx="57" cy="47.4" r="1" fill="#a01010" />
      <ellipse cx="50" cy="55" rx="4.4" ry="4" fill="#d0584a" {...S} />
      <path d="M44 66 Q50 70 56 66" stroke="#3a0a0a" strokeWidth="2" fill="none" />
      <path d="M28 34 Q50 6 72 34 L66 30 Q50 22 34 30Z" fill="#241a14" {...S} />
      <path d="M26 34 H74" stroke={INK} strokeWidth="3" />
      <g transform="translate(76 80) rotate(18)">
        <rect width="10" height="26" rx="3" fill="#4a7a3a" {...S} />
        <rect x="3" y="-8" width="4" height="9" fill="#4a7a3a" {...S} />
        <rect x="1" y="8" width="8" height="10" fill="#e8d8a8" />
      </g>
      <path d="M12 118 L20 84 Q22 76 14 78" stroke="#4a3a22" strokeWidth="3" fill="none" />
    </g>
  ),
};
