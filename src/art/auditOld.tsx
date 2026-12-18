// 审核对比专用：被重设计前的旧版卡面（原样保留，仅供「新旧对照」画廊展示，不参与对局渲染）。
import { INK, S, Bust, Eyes, Neck, type Art } from './kit';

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

  // 旧·戴安：近白金发（原作是金棕 honey blonde）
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

  // 旧·莎拉：发明的墨镜 + 近黑发色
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

  // 旧·奥黛丽：粉色上衣、缺蓝发带
  audrey: () => (
    <g>
      <circle cx="50" cy="52" r="42" fill="#0e0e12" {...S} />
      {[38, 32, 26, 20].map((r) => (
        <circle key={r} cx="50" cy="52" r={r} fill="none" stroke="#fff" strokeOpacity=".16" />
      ))}
      <path d="M20 30 A36 36 0 0 1 50 16" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Bust fill="#e88aa6" w={34} y={82} />
      <path d="M40 82 Q50 92 60 82" fill="none" stroke="#fff" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={42 + i * 4} cy={88 + Math.abs(2 - i) * 1.2} r="1.4" fill="#f7efe4" />
      ))}
      <Neck fill="#ecd4c0" y={62} h={22} />
      <path d="M33 46 Q33 24 50 24 Q67 24 67 46 Q67 66 50 70 Q33 66 33 46Z" fill="#f1dccb" {...S} />
      <path d="M28 66 Q22 22 50 18 Q80 22 72 66 Q70 46 66 40 Q58 30 48 30 Q40 32 34 42 Q30 52 28 66Z" fill="#150f13" {...S} />
      <path d="M36 26 Q50 18 62 26" stroke="#8f8aa0" strokeWidth="1.4" fill="none" />
      <path d="M38 41 Q42 37 47 40 M53 40 Q58 37 62 41" stroke={INK} strokeWidth="1.8" fill="none" />
      <Eyes y={46} dx={8} rx={3} ry={2.1} pr={1.4} />
      <path d="M42 59 Q46 56 50 58 Q54 56 58 59 Q50 65 42 59Z" fill="#c8102e" {...S} />
      <path d="M50 62 Q58 70 64 64 Q60 60 56 66 M64 64 q4 -5 1 -8" stroke="#3f8a3a" strokeWidth="1.2" fill="none" />
      <circle cx="64" cy="55" r="3" fill="#c8102e" stroke={INK} strokeWidth=".8" />
    </g>
  ),

  // 旧·巨人：黑领结 + 顶部发缕
  giant: () => (
    <g>
      <path d="M10 121 L16 88 Q24 80 36 78 L64 78 Q76 80 84 88 L90 121Z" fill="#0b0b0f" {...S} />
      <path d="M40 78 L50 108 L60 78Z" fill="#f2efe6" {...S} />
      <path d="M43 86 L50 90 L57 86 L57 94 L50 90 L43 94Z" fill="#0b0b0f" stroke="#444" strokeWidth=".6" />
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
      <path d="M38 -2 Q30 4 32 12 M62 -2 Q70 4 68 12" stroke="#e8e4da" strokeWidth="2" fill="none" />
      <circle cx="82" cy="102" r="20" fill="#ffd24a" opacity=".2" />
      <circle cx="82" cy="102" r="11" fill="#ffd24a" opacity=".5" />
      <circle cx="82" cy="102" r="6" fill="#fff3b0" stroke="#fff" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M82 102 L${82 + Math.cos(i * 0.785) * 22} ${102 + Math.sin(i * 0.785) * 22}`} stroke="#ffe27a" strokeOpacity=".5" />
      ))}
    </g>
  ),

  // 旧·本：粉腮红 + 紫西装（原作是全脸白妆 + 金印花西装）
  ben: () => (
    <g>
      <Bust fill="#2a1a3a" w={36} y={78} />
      <path d="M36 78 L50 108 L64 78 Q58 90 50 90 Q42 90 36 78Z" fill="#f0e8f0" {...S} />
      <path d="M40 82 q-4 6 0 12 q4 -4 2 -10 M60 82 q4 6 0 12 q-4 -4 -2 -10" fill="#f0e8f0" stroke={INK} strokeWidth="1" />
      <Neck fill="#f0dcd0" y={62} />
      <path d="M34 46 Q34 28 50 28 Q66 28 66 46 Q66 66 50 70 Q34 66 34 46Z" fill="#f6e2d6" {...S} />
      <path d="M32 40 Q26 22 40 16 Q50 8 62 16 Q76 22 68 40 Q66 28 50 26 Q34 28 32 40Z" fill="#6a2a22" {...S} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={34 + i * 8} cy={20 + (i % 2) * 3} r="4" fill="#6a2a22" stroke={INK} strokeWidth="1" />
      ))}
      <path d="M38 41 Q42 37 46 41 M54 41 Q58 37 62 41" stroke="#2a1a10" strokeWidth="1" fill="none" />
      <path d="M36 46 Q42 42 47 46 Q42 50 36 46Z M64 46 Q58 42 53 46 Q58 50 64 46Z" fill="#fff" stroke={INK} />
      <circle cx="42" cy="46" r="1.8" fill="#3a5a8a" />
      <circle cx="58" cy="46" r="1.8" fill="#3a5a8a" />
      <path d="M36 44 Q40 38 46 42 M64 44 Q60 38 54 42" stroke="#6a3a9a" strokeWidth="2" fill="none" opacity=".6" />
      <circle cx="38" cy="55" r="5" fill="#ff7a8a" opacity=".55" />
      <circle cx="62" cy="55" r="5" fill="#ff7a8a" opacity=".55" />
      <path d="M43 62 Q50 58 57 62 Q50 66 43 62Z" fill="#b01a3a" {...S} />
      <g transform="translate(58 76) rotate(-24)">
        <rect width="8" height="10" fill="#4a4a4a" {...S} />
        <path d="M-2 0 H10 L12 -8 H-4Z" fill="#9a9a9a" {...S} />
        <circle cx="4" cy="-12" r="6" fill="#fff6b0" stroke={INK} />
      </g>
      <circle cx="64" cy="60" r="14" fill="#fff6b0" opacity=".25" />
    </g>
  ),

  // 旧·女巫：水晶球里是无内容的粉色色块（原作球中显影 Sailor）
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
        <circle cx="0" cy="2" r="5" fill="#ffb8e0" opacity=".7" />
        <path d="M-8 12 H8 L6 18 H-6Z" fill="#6a4a14" stroke={INK} />
      </g>
    </g>
  ),

  // 旧·梅里克：独眼黑洞（原作是大颅畸形 + 温和的双眼）
  merrick: () => (
    <g>
      <path d="M12 121 Q12 78 34 70 H66 Q88 78 88 121Z" fill="#6a5a46" {...S} />
      <path d="M26 100 H74 M24 110 H76" stroke="#3a2a1a" strokeOpacity=".5" />
      <path d="M30 72 Q10 52 22 28 Q30 8 52 8 Q78 10 80 34 Q82 52 70 72Z" fill="#8a7a62" {...S} />
      <path d="M52 8 Q40 40 46 72 M66 14 Q58 40 64 72" stroke="#4a3a26" fill="none" strokeWidth="1.4" />
      <path d="M24 30 Q20 44 28 56" stroke="#4a3a26" fill="none" />
      <path d="M62 14 Q86 14 82 40 Q80 54 68 60" fill="#a89a80" opacity=".6" />
      <ellipse cx="54" cy="40" rx="5.2" ry="4" fill="#050505" stroke={INK} strokeWidth="1.6" />
      <circle cx="55" cy="41" r="2" fill="#d8e4f0" />
      <circle cx="55.6" cy="40.4" r=".8" fill="#fff" />
      <path d="M32 72 L68 72" stroke="#3a2a1a" strokeWidth="2.6" />
      <path d="M12 121 V104 L18 96 V88 L22 80 L26 88 V96 L32 104 V121Z" fill="#e8e0cc" {...S} />
      <path d="M50 121 V100 L56 92 V82 L60 72 L64 82 V92 L70 100 V121Z" fill="#d8cfb8" {...S} />
      <path d="M22 80 V70 M60 72 V62" stroke={INK} strokeWidth="1.4" />
      <path d="M16 104 H28 M54 100 H66" stroke="#9a8a68" />
      <circle cx="22" cy="90" r="2" fill="#2a2a2a" />
    </g>
  ),

  // 旧·菲得：浅黄发 + 金属胸甲（原作是亮橙发 + 裸胸翼裆）
  feyd: () => (
    <g>
      <Bust fill="#8a1e1e" w={38} y={80} />
      <path d="M34 82 H66 V121 H34Z" fill="#6a6a70" {...S} />
      <path d="M40 82 L50 96 L60 82M36 96 H64 M38 108 H62" stroke="#c0c0c8" strokeWidth="1.6" fill="none" />
      <circle cx="50" cy="104" r="3" fill="#d4a63a" {...S} />
      <path d="M26 86 Q18 96 24 110 M74 86 Q82 96 76 110" stroke="#3a3a40" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Neck fill="#c0b0a8" y={62} />
      <path d="M34 46 Q34 26 50 26 Q66 26 66 46 Q66 68 50 72 Q34 68 34 46Z" fill="#d8c4b6" {...S} />
      <path d="M50 26 Q66 26 66 46 Q66 68 50 72Z" fill="#a01010" opacity=".3" />
      <path d="M32 44 Q26 14 50 8 Q74 14 68 44 Q64 26 52 26 Q38 26 32 44Z" fill="#e8d890" {...S} />
      <path d="M34 20 L28 10 M42 14 L40 2 M54 12 L58 0 M64 18 L72 8" stroke="#e8d890" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 40 L47 43 M64 40 L53 43" stroke="#7a6a2a" strokeWidth="2" />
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

  // 旧·妮基：锤子（原作标志道具是螺丝刀）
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
      <g transform="translate(70 90) rotate(-30)">
        <rect width="4" height="24" fill="#aab0b8" {...S} />
        <rect x="-3" y="22" width="10" height="9" rx="2" fill="#d8a82a" {...S} />
      </g>
    </g>
  ),
};
