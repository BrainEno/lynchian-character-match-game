import { INK, S, Eyes, Bust, Neck, Steam, spikeD, type Art } from './kit';

export const tp2: Record<string, Art> = {
  // 戈登·科尔：助听器 + 声波
  gordon: () => (
    <g>
      <Bust fill="#2a3f66" w={40} y={78} />
      <path d="M40 78 L50 100 L60 78Z" fill="#eee9dc" {...S} />
      <path d="M49 82 H51 L52 100 H48Z" fill="#8a1a24" />
      <rect x="60" y="94" width="18" height="14" rx="2" fill="#cdb98f" {...S} />
      <circle cx="66" cy="101" r="3.4" fill="#444" stroke={INK} />
      <path d="M66 101 l2 -2" stroke="#fff" />
      <rect x="72" y="97" width="4" height="3" fill="#a31d1d" />
      <Neck fill="#d8b9a0" y={62} />
      <path d="M30 40 Q22 24 32 16 Q40 12 42 22 M70 40 Q78 24 68 16 Q60 12 58 22 M38 18 Q50 10 62 18" fill="#c8c4be" stroke={INK} strokeWidth="1.2" />
      <path d="M34 44 Q34 24 50 24 Q66 24 66 44 Q66 66 50 70 Q34 66 34 44Z" fill="#e6c8ac" {...S} />
      <path d="M33 22 Q50 12 67 22 L64 30 Q50 22 36 30Z" fill="#c8c4be" {...S} />
      <rect x="36" y="38" width="12" height="11" rx="3" fill="#bde0e8" fillOpacity=".55" stroke={INK} strokeWidth="2.6" />
      <rect x="52" y="38" width="12" height="11" rx="3" fill="#bde0e8" fillOpacity=".55" stroke={INK} strokeWidth="2.6" />
      <path d="M48 42 H52" stroke={INK} strokeWidth="2.2" />
      <circle cx="42" cy="44" r="2" fill={INK} />
      <circle cx="58" cy="44" r="2" fill={INK} />
      <path d="M43 58 Q50 70 57 58 Q50 54 43 58Z" fill="#4a1010" {...S} />
      <path d="M34 40 L28 38 M66 40 L72 38" stroke="#000" />
      <path d="M62 44 Q76 40 76 52 Q70 60 66 52" fill="#d9b497" {...S} />
      <rect x="70" y="48" width="9" height="10" rx="3" fill="#cdb98f" {...S} />
      <path d="M80 44 Q86 52 80 60 M85 40 Q94 52 85 64" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" fill="none" />
    </g>
  ),

  // 戴安：铂金短发 + 墨镜 + 磁带录音机
  diane: () => (
    <g>
      <Bust fill="#6a2a46" w={34} y={80} />
      <Neck fill="#ead5c4" y={62} />
      <path d="M34 46 Q34 24 50 24 Q66 24 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f4e3d3" {...S} />
      <path d="M26 74 Q18 22 50 18 Q82 22 74 74 L66 72 Q70 40 62 32 Q52 38 40 32 Q30 40 34 72Z" fill="#efe6c9" {...S} />
      <path d="M32 30 Q50 40 68 30" stroke="#c7bc98" strokeWidth="1.6" fill="none" />
      <path d="M34 42 H66 L64 50 Q58 52 54 50 L50 46 L46 50 Q42 52 36 50Z" fill="#1b1030" {...S} />
      <path d="M38 44 l6 0 M56 44 l6 0" stroke="#9a7ae0" strokeOpacity=".8" strokeWidth="1.2" />
      <path d="M42 60 Q50 57 58 60 Q50 64 42 60Z" fill="#a8132a" {...S} />
      <path d="M58 61 L74 56" stroke="#f4efe0" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="75" cy="55.5" r="1.6" fill="#ff7a2a" />
      <path d="M76 52 q4 -5 0 -9 q-3 -4 1 -8" stroke="#fff" strokeOpacity=".5" fill="none" strokeWidth="1.6" />
      <g transform="translate(14 92)">
        <rect width="46" height="26" rx="3" fill="#2d2d33" {...S} />
        <rect x="4" y="3" width="38" height="12" rx="2" fill="#a8b0a8" stroke={INK} />
        <circle cx="14" cy="9" r="4" fill="#111" stroke="#ddd" />
        <circle cx="32" cy="9" r="4" fill="#111" stroke="#ddd" />
        <path d="M14 5 V13 M10 9 H18 M32 5 V13 M28 9 H36" stroke="#ddd" strokeWidth=".8" />
        <circle cx="10" cy="21" r="2.2" fill="#d33" />
        <rect x="16" y="19" width="22" height="4" fill="#555" />
      </g>
    </g>
  ),

  // 伐木工：整张脸涂满煤灰 + 收音机的噪音（原作不戴帽）
  woodsman: () => (
    <g>
      <path d="M8 121 Q10 82 34 76 L66 76 Q90 82 92 121Z" fill="#090909" {...S} />
      <path d="M50 76 V121" stroke="#333" />
      <path d="M36 78 L50 94 L64 78" fill="#b0a894" {...S} />
      {/* 无帽：沾满煤灰、乱蓬蓬的头发 */}
      <path d="M31 48 Q27 34 33 26 Q31 17 39 15 Q43 8 51 11 Q59 8 63 15 Q72 18 68 27 Q74 36 69 48 Q65 37 59 34 Q54 31 50 32 Q45 31 40 34 Q34 38 31 48Z" fill="#161616" stroke="#2e2e2e" strokeWidth="1.2" strokeLinejoin="round" />
      {/* 煤灰脸：近乎全黑，灰斑驳杂 */}
      <path d="M33 50 Q33 32 50 31 Q67 32 67 50 Q67 69 50 73 Q33 69 33 50Z" fill="#101010" stroke="#2c2c2c" strokeWidth="1.2" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={38 + ((i * 13) % 26)} cy={40 + ((i * 11) % 24)} rx={3 + (i % 3)} ry={2.2} fill="#3a3a3a" opacity=".65" />
      ))}
      {/* 黑脸上唯一清晰的眼睛 */}
      <ellipse cx="43" cy="48" rx="3" ry="3.4" fill="#d8d4c8" />
      <ellipse cx="57" cy="48" rx="3" ry="3.4" fill="#d8d4c8" />
      <circle cx="43" cy="49" r="1.2" fill="#141414" />
      <circle cx="57" cy="49" r="1.2" fill="#141414" />
      {/* 念诗的嘴 + 纠结的乱胡 */}
      <ellipse cx="50" cy="64" rx="4.6" ry="4.2" fill="#000" stroke="#3f3f3f" strokeWidth=".8" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${40 + i * 4} ${68 + (i % 2) * 2} q${i % 2 ? 3 : -3} 6 ${i % 2 ? -2 : 2} 11`} stroke="#2b2b2b" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      ))}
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

  // 莎拉·帕尔默：剥开的脸，黑暗从下颌涌出
  sarah: () => (
    <g>
      <Bust fill="#c88aa0" w={38} y={80} />
      <path d="M34 82 Q50 96 66 82" fill="#e9b5c6" {...S} />
      <Neck fill="#d8bba8" y={62} />
      <path d="M28 60 Q18 20 50 16 Q82 20 72 60 Q72 40 64 34 Q50 28 36 34 Q28 42 28 60Z" fill="#2a1c1a" {...S} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q64 62 58 68 L42 68 Q36 62 34 46Z" fill="#dec3ae" {...S} />
      <path d="M38 60 L62 60 Q64 64 62 74 Q50 98 38 74 Q36 64 38 60Z" fill="#050407" {...S} />
      {[[44, 70], [50, 78], [56, 70], [48, 66], [54, 84], [58, 76]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r=".9" fill="#fff" opacity=".8" />
      ))}
      <path d="M38 60 L34 66 L38 70 M62 60 L66 66 L62 70" fill="#dec3ae" stroke={INK} strokeWidth="1" />
      <path d="M38 61 L42 66 L46 61 L50 66 L54 61 L58 66 L62 61" fill="none" stroke="#7a1c28" strokeWidth="1.4" />
      <rect x="35" y="39" width="13" height="9" rx="4" fill="#111" stroke="#666" strokeWidth="1.4" />
      <rect x="52" y="39" width="13" height="9" rx="4" fill="#111" stroke="#666" strokeWidth="1.4" />
      <path d="M48 43 H52" stroke="#666" strokeWidth="1.6" />
      <path d="M38 41 l6 0" stroke="#fff" strokeOpacity=".5" />
      <path d="M72 84 L88 74" stroke="#f0ead8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="89" cy="73" r="1.8" fill="#ff7a2a" />
      <path d="M90 68 q5 -6 0 -12 q-4 -5 1 -10" stroke="#ddd" strokeOpacity=".5" fill="none" strokeWidth="2" />
    </g>
  ),

  // 菲利普·杰弗里斯：一把会说话的蒸汽水壶
  jeffries: () => (
    <g>
      <ellipse cx="50" cy="108" rx="34" ry="5" fill="#000" opacity=".45" />
      <path d="M22 100 Q18 62 34 56 L66 56 Q82 62 78 100 Q50 110 22 100Z" fill="#6a6f78" {...S} />
      <path d="M28 96 Q26 70 36 62" stroke="#c5ccd6" strokeWidth="4" strokeOpacity=".6" fill="none" strokeLinecap="round" />
      <path d="M32 58 Q50 48 68 58 L66 52 Q50 44 34 52Z" fill="#4a4e56" {...S} />
      <path d="M46 46 Q50 38 54 46Z" fill="#2a2d32" {...S} />
      <path d="M78 76 Q96 70 92 52 Q90 46 82 50" fill="none" stroke="#4a4e56" strokeWidth="5" strokeLinecap="round" />
      <path d="M24 84 Q8 88 8 70 L16 74" fill="#6a6f78" {...S} />
      <path d="M8 70 q-3 -6 2 -10" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <path d="M36 78 Q50 70 64 78 Q64 90 50 90 Q36 90 36 78Z" fill="#1b0a0a" {...S} />
      <path d="M38 79 Q50 74 62 79" stroke="#c48a7a" strokeWidth="3" fill="none" />
      <circle cx="42" cy="68" r="2" fill="#fff" stroke={INK} />
      <circle cx="58" cy="68" r="2" fill="#fff" stroke={INK} />
      <Steam x={50} y={42} o={0.8} />
      <path d="M40 30 Q36 14 46 4 M62 28 Q70 12 60 2" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M44 20 q6 -8 12 0 q4 8 -6 12 q-8 -4 -6 -12Z" fill="#fff" opacity=".28" />
    </g>
  ),

  // 实验体：核爆虚空中诞生的苍白人形，巨口吐出裹着鲍勃的卵
  experiment: () => (
    <g>
      {/* 虚空 */}
      <rect width="100" height="120" fill="#06040b" />
      {[[10, 16], [88, 24], [14, 100], [90, 104], [50, 6], [80, 58], [16, 58]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1" fill="#cfd4e8" opacity=".5" />
      ))}
      {/* 苍白人形：无颈，头身一体 */}
      <path d="M31 121 Q28 94 34 78 Q29 60 36 45 Q40 30 50 28 Q60 30 64 45 Q71 60 66 78 Q72 94 69 121Z" fill="#d9d4cc" {...S} />
      {/* 头侧两只小角 */}
      <path d="M41 31 Q38 21 42 15 Q44 24 46 29 M59 31 Q62 21 58 15 Q56 24 54 29" fill="#c6bfb4" {...S} />
      {/* 小眼 */}
      <ellipse cx="44" cy="42" rx="2.3" ry="2.7" fill="#17121c" />
      <ellipse cx="56" cy="42" rx="2.3" ry="2.7" fill="#17121c" />
      {/* 占满半张脸的巨口 */}
      <path d="M50 49 Q63 53 62 67 Q61 79 50 83 Q39 79 38 67 Q37 53 50 49Z" fill="#0a0610" {...S} />
      <path d="M41 55 l3 4 l3 -4 l3 4 l3 -4 l3 4 l3 -4 M42 77 l3 -4 l3 4 l3 -4 l3 4 l3 -4 l3 4" fill="none" stroke="#efe9dc" strokeWidth="1.4" strokeLinejoin="round" />
      {/* 细臂 + 反向拇指的手 */}
      <path d="M34 74 Q24 84 23 99 Q24 105 28 105 Q31 99 31 93 Q32 85 37 79" fill="#d9d4cc" {...S} />
      <path d="M66 74 Q76 84 77 99 Q76 105 72 105 Q69 99 69 93 Q68 85 63 79" fill="#d9d4cc" {...S} />
      <path d="M25 97 l-5 -3 M75 97 l5 -3" stroke="#8f8880" strokeWidth="2.6" strokeLinecap="round" />
      {/* 吐出的卵：小卵 + 一颗裹着鲍勃的卵 */}
      <ellipse cx="63" cy="90" rx="4.2" ry="5" fill="#eae4d6" {...S} />
      <ellipse cx="80" cy="103" rx="7.4" ry="8.2" fill="#e8e2d4" {...S} />
      <circle cx="80" cy="102" r="4.8" fill="#9a958c" />
      <path d="M75 100 Q76 95 80 94 Q84 95 85 100 Q87 97 88 100 Q89 104 85 106 Q80 109 75 106 Q71 104 72 100 Q73 97 75 100Z" fill="#b9b4ab" />
      <circle cx="78" cy="102" r=".9" fill="#111" />
      <circle cx="83" cy="102" r=".9" fill="#111" />
      <path d="M78 105 q2.2 1.6 4.4 0" stroke="#111" strokeWidth=".9" fill="none" />
      <ellipse cx="57" cy="66" rx="3" ry="3.4" fill="#eae4d6" {...S} />
    </g>
  ),

  // 杜鲁门警长：硕大星徽 + 宽边警帽
  truman: () => (
    <g>
      <Bust fill="#6a5a3a" w={40} y={78} />
      <path d="M36 78 L50 98 L64 78" fill="#c9c0a0" {...S} />
      <path d="M50 98 V121" stroke={INK} strokeWidth="1.2" />
      <path
        d="M66 92 l3 7 l8 0 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 l8 0Z"
        fill="#e8c23a"
        {...S}
      />
      <circle cx="66" cy="102" r="2.2" fill="#a07a14" />
      <Neck fill="#d4aa8c" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#dcb89c" {...S} />
      <path d="M34 46 Q38 64 50 66 Q62 64 66 46 Q66 70 50 72 Q34 70 34 46Z" fill="#8a6a50" opacity=".25" />
      <Eyes y={46} dx={8} rx={3} ry={1.8} pr={1.3} />
      <path d="M38 41 L46 43 M62 41 L54 43" stroke="#3a2a1a" strokeWidth="2" />
      <path d="M44 61 Q50 59 56 61" stroke="#6a3a30" strokeWidth="1.5" fill="none" />
      <path d="M50 46 L48 55 L53 55" stroke="#8a6a54" fill="none" />
      <path d="M12 34 Q50 24 88 34 Q82 38 70 36 Q70 12 50 10 Q30 12 30 36 Q18 38 12 34Z" fill="#7a5a30" {...S} />
      <path d="M30 32 Q50 38 70 32" stroke="#3a2a14" strokeWidth="2.4" fill="none" />
      <path d="M46 14 l4 -4 l4 4" fill="#e8c23a" stroke={INK} strokeWidth=".8" />
      <path d="M14 36 Q24 34 30 36" stroke="#fff" strokeOpacity=".3" fill="none" />
    </g>
  ),

  // 乔西：被困在抽屉拉手里的女人
  josie: () => (
    <g>
      <rect x="4" y="6" width="92" height="108" rx="3" fill="#5a3418" {...S} />
      <rect x="12" y="14" width="76" height="92" rx="2" fill="#7a4a24" stroke="#2a160a" strokeWidth="1.4" />
      <path d="M16 20 Q50 14 84 22 M16 34 Q50 28 84 36 M16 48 Q50 42 84 50 M16 76 Q50 70 84 78 M16 90 Q50 84 84 92" stroke="#3a210f" strokeWidth="1" fill="none" opacity=".7" />
      <rect x="40" y="86" width="20" height="14" rx="2" fill="#2a160a" opacity=".0" />
      <circle cx="50" cy="52" r="26" fill="#b9873f" {...S} />
      <circle cx="50" cy="52" r="26" fill="none" stroke="#e8c070" strokeWidth="1.6" strokeDasharray="30 20" strokeOpacity=".7" />
      <circle cx="50" cy="52" r="20" fill="#9a6a2c" opacity=".5" />
      <path d="M36 52 Q36 36 50 36 Q64 36 64 52 Q64 66 50 70 Q36 66 36 52Z" fill="#e8d3bb" {...S} />
      <path d="M33 56 Q28 30 50 30 Q72 30 67 56 Q62 38 50 40 Q38 38 33 56Z" fill="#14100f" {...S} />
      <path d="M40 49 Q44 52 48 49 M52 49 Q56 52 60 49" stroke={INK} strokeWidth="1.5" fill="none" />
      <path d="M44 62 Q50 59 56 62 Q50 66 44 62Z" fill="#a31d2a" stroke={INK} strokeWidth=".8" />
      <path d="M41 53 Q39 58 41 63 M59 53 Q61 58 59 63" stroke="#7ac2e8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="96" r="3" fill="#2a160a" stroke="#cfa14a" />
      <rect x="49" y="97" width="2" height="6" fill="#2a160a" />
      <path d="M8 10 L16 18 M92 10 L84 18" stroke="#2a160a" strokeWidth="2" />
    </g>
  ),

  // 猫头鹰：猫头鹰洞穴的符号
  owl: () => (
    <g>
      <path d="M22 100 Q14 50 30 30 Q40 18 50 20 Q60 18 70 30 Q86 50 78 100 Q50 116 22 100Z" fill="#7a6a58" {...S} />
      {[0, 1, 2, 3, 4].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <path
            key={r + '-' + c}
            d={`M${32 + c * 11 + (r % 2) * 5} ${62 + r * 8} l5 6 l5 -6`}
            stroke="#3b3128"
            strokeWidth="1.6"
            fill="none"
          />
        ))
      )}
      <path d="M26 34 L20 14 L36 26 M74 34 L80 14 L64 26" fill="#5a4c3e" {...S} />
      <circle cx="38" cy="44" r="16" fill="#cfc4ae" {...S} />
      <circle cx="62" cy="44" r="16" fill="#cfc4ae" {...S} />
      <circle cx="38" cy="44" r="11" fill="#f2c63a" {...S} />
      <circle cx="62" cy="44" r="11" fill="#f2c63a" {...S} />
      <circle cx="38" cy="44" r="6" fill="#0a090b" />
      <circle cx="62" cy="44" r="6" fill="#0a090b" />
      <circle cx="40" cy="42" r="1.8" fill="#fff" />
      <circle cx="64" cy="42" r="1.8" fill="#fff" />
      <path d="M50 46 L45 58 L50 66 L55 58Z" fill="#d89a2a" {...S} />
      <g transform="translate(50 88)" stroke="#f2e6c4" strokeWidth="1.6" fill="none">
        <circle r="9" />
        <circle r="5" />
        <path d="M-9 0 H9 M0 -9 V9" strokeOpacity=".6" />
      </g>
      <path d="M14 108 Q8 96 14 84 M86 108 Q92 96 86 84" stroke="#4a3d30" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),

  // 韦利·布兰多：皮夹克 + 墨镜 + 骑士帽
  wally: () => (
    <g>
      <Bust fill="#15151a" w={42} y={78} />
      <path d="M38 78 L50 96 L62 78Z" fill="#f4f1ea" {...S} />
      <path d="M34 80 L44 121 M66 80 L56 121" stroke="#555" strokeWidth="1.4" />
      <circle cx="40" cy="104" r="2" fill="#bbb" />
      <circle cx="60" cy="104" r="2" fill="#bbb" />
      <path d="M20 94 Q30 90 36 96 M64 96 Q70 90 80 94" stroke="#444" strokeWidth="1.6" fill="none" />
      <Neck fill="#d9b49a" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#e3c0a6" {...S} />
      <path d="M30 34 Q50 4 70 34 L66 30 Q50 22 34 30Z" fill="#111" {...S} />
      <path d="M26 34 Q50 24 74 34 Q76 38 66 38 Q50 34 34 38 Q24 38 26 34Z" fill="#0c0c0e" {...S} />
      <path d="M46 14 l4 -5 l4 5 l-4 4Z" fill="#c9c9c9" stroke={INK} />
      <path d="M30 38 Q26 44 28 52" stroke="#aaa" strokeWidth="1.4" fill="none" strokeDasharray="2 2" />
      <path d="M35 44 H65 V51 Q58 54 52 51 L48 48 L48 51 Q42 54 35 51Z" fill="#050505" {...S} />
      <path d="M38 46 l7 0" stroke="#fff" strokeOpacity=".5" />
      <path d="M42 62 Q50 58 58 62" stroke="#7a3a2a" strokeWidth="1.6" fill="none" />
      <path d="M46 63 L56 63" stroke="#f6f2e6" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M34 54 L30 62 M66 54 L70 62" stroke="#222" strokeWidth="2" />
    </g>
  ),

  // 奈朵：眼睛被皮肤封住的盲女
  naido: () => (
    <g>
      <path d={spikeD(50, 44, 22, 40, 20, 5.3, Math.PI * 0.6, Math.PI * 2.4)} fill="#6a6a70" stroke={INK} strokeWidth="1.2" />
      <path d="M14 121 Q14 84 36 78 H64 Q86 84 86 121Z" fill="#6a7684" {...S} />
      <path d="M30 96 H70 M26 108 H74" stroke="#9aa6b4" strokeOpacity=".5" />
      <Neck fill="#d8c0b0" y={62} />
      <path d="M35 46 Q35 24 50 24 Q65 24 65 46 Q65 68 50 72 Q35 68 35 46Z" fill="#e4cdbd" {...S} />
      <path d="M50 24 Q65 24 65 46 Q65 68 50 72Z" fill="#000" opacity=".15" />
      <path d="M37 32 Q50 26 63 32 Q60 28 50 28 Q40 28 37 32Z" fill="#6a6a70" />
      <path d="M38 44 Q43 41 48 44 M52 44 Q57 41 62 44" stroke="#b49a8a" strokeWidth="1.4" fill="none" />
      <path d="M38 45 Q43 49 48 45 M52 45 Q57 49 62 45" stroke="#c4aa9a" strokeWidth=".8" fill="none" />
      <path d="M40 43 l4 5 M58 43 l-4 5" stroke="#cdb4a4" strokeWidth=".8" />
      {[[40, 40], [60, 40], [44, 52], [56, 52], [50, 36]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r=".6" fill="#b49a8a" />
      ))}
      <path d="M44 60 Q50 63 56 60" stroke="#8a5048" strokeWidth="1.6" fill="none" />
      <path d="M50 46 L48 55 L52 55" stroke="#b49a8a" fill="none" />
      <path d="M26 20 l6 10 l-4 0 l6 12 M78 18 l-6 12 l4 0 l-8 14" stroke="#7ad4ff" strokeWidth="1.6" fill="none" />
      <path d="M72 100 L88 84" stroke="#e4cdbd" strokeWidth="5" strokeLinecap="round" />
      <circle cx="89" cy="83" r="4" fill="#cfd4d8" {...S} />
      <path d="M86 80 l6 6" stroke="#444" />
    </g>
  ),

  // 利兰·帕尔默：一夜白头 + 镜中的鲍勃
  leland: () => (
    <g>
      <rect x="6" y="6" width="88" height="108" rx="6" fill="#1a1620" stroke="#c9a640" strokeWidth="3" />
      <path d="M12 12 H88 V108 H12Z" fill="#2a2434" />
      <path d="M60 12 L48 50 L66 58 L56 108 M60 12 L74 40 L88 38" stroke="#fff" strokeOpacity=".25" fill="none" />
      <g opacity=".5" transform="translate(6 -4)">
        <path d={spikeD(50, 48, 16, 32, 16, 2.1, Math.PI * 0.7, Math.PI * 2.3)} fill="#8a8a86" />
        <path d="M36 46 Q36 28 50 28 Q64 28 64 46 Q64 66 50 70 Q36 66 36 46Z" fill="#b8a090" />
        <circle cx="44" cy="46" r="3.4" fill="#fff" />
        <circle cx="57" cy="46" r="3.4" fill="#fff" />
        <path d="M42 58 Q50 54 58 58 Q56 66 50 66 Q44 66 42 58Z" fill="#100" />
      </g>
      <Bust fill="#0b0b10" w={36} y={82} />
      <path d="M40 82 L50 94 L60 82Z" fill="#f4f1ea" {...S} />
      <path d="M44 88 L50 92 L56 88 L56 96 L50 92 L44 96Z" fill="#050505" stroke="#666" strokeWidth=".6" />
      <Neck fill="#d5b8a2" y={64} h={18} />
      <path d="M36 46 Q36 28 50 28 Q64 28 64 46 Q64 68 50 72 Q36 68 36 46Z" fill="#e2c6b0" {...S} />
      <path d="M30 46 Q22 20 40 14 Q48 6 60 12 Q78 18 70 46 Q64 30 52 30 Q38 30 30 46Z" fill="#f4f2ee" {...S} />
      <path d="M26 36 l-6 -6 M74 36 l6 -6 M34 18 l-4 -8 M64 14 l6 -8 M50 10 l0 -8" stroke="#f4f2ee" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M39 40 L47 42 M61 40 L53 42" stroke="#aaa" strokeWidth="1.8" />
      <Eyes y={47} dx={7} rx={3} ry={2.8} pr={1.2} />
      <path d="M40 52 Q38 60 40 66 M60 52 Q62 60 60 66" stroke="#7ac2e8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M43 60 Q50 66 57 60 Q50 63 43 60Z" fill="#3a1010" stroke={INK} strokeWidth=".8" />
    </g>
  ),
};
