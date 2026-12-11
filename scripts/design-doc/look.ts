/**
 * “Lynchian Portrait Standard v2” 参数化概念渲染器（纯字符串输出，无 React）。
 * 目标：在 200x240 卡片尺寸下做到 骨骼差异 / 明暗结构 / 服装语法 / 角色识别度，
 * 而不是“换发型换脸”。所有 id 以 uid 前缀，保证 70 张内联到同一页不串色。
 */

export type Bone = 'oval' | 'square' | 'long' | 'gaunt' | 'round' | 'heart' | 'heavy';
export type Hair =
  | 'sidepart' | 'slick' | 'bob' | 'waves' | 'longgrey' | 'pompadour' | 'receding'
  | 'curls' | 'bald' | 'shag' | 'beehive' | 'ponytail' | 'veil' | 'none'
  | 'choppy' | 'shaved' | 'mane' | 'glam';
export type Wear = 'suit' | 'tux' | 'denim' | 'sweater' | 'coat' | 'uniform' | 'robe' | 'gown' | 'shirt' | 'leather' | 'bigcoat' | 'plaid' | 'scrubs';
export type Extra = 'gasmask' | 'masklow' | 'patch' | 'shades' | '3dglasses' | 'soot' | 'tears' | 'beard' | 'scar' | 'glasses' | 'redlens' | 'blind' | 'none';
export type Prop = 'cup' | 'cherry' | 'log' | 'recorder' | 'key' | 'can' | 'note' | 'coins' | 'glove' | 'cig' | 'bulb' | 'ball' | 'dust' | 'crown' | 'plastic' | 'none';
export type Back = 'curtain' | 'blinds' | 'rings' | 'radiator' | 'palm' | 'fog' | 'none';

export interface Look {
  uid: string;
  bone: Bone;
  skin: string;
  shade: string;
  hair: Hair;
  hairColor: string;
  wear: Wear;
  cloth: string;
  cloth2: string;
  accent: string;
  bg1: string;
  bg2: string;
  key: string;
  light?: 'left' | 'right';
  extra?: Extra;
  brow?: number;
  eye?: 'wide' | 'narrow' | 'dead' | 'soft' | 'closed' | 'sad';
  mouth?: 'flat' | 'smile' | 'grimace' | 'open' | 'sad' | 'lips';
  props?: Prop[];
  halo?: string | null;
  back?: Back;
  /** 逐角色微调：某层叠加的半透明色（如红玻璃、金色反光） */
  tint?: string;
  /** 逐角色微调：轮廓光强度 0–1 */
  edge?: number;
  /** 逐角色微调：整体压暗 0–1（越接近 1 越暗） */
  dim?: number;
  /** 逐角色微调：头部整体缩放（1 = 默认），用于矮身/巨颅 */
  scale?: number;
  /** 逐角色微调：头部纵向偏移（px，正=下移） */
  drop?: number;
  /** 逐角色微调：下颌加宽（0–1） */
  jaw?: number;
  /** 眉毛颜色（金发角色需要浅眉，否则显得凶） */
  browColor?: string;
  /** 非人卡：机器形态（Jeffries 的蒸汽机器），跳过人脸管线 */
  machine?: boolean;
  /** 虹膜颜色（默认用主光色，真人角色应改为眼睛本色） */
  iris?: string;
  /** 塑料高光：0–1，劳拉「包裹」意象，只压在下缘 */
  plastic?: number;
  /** 额头皱纹（0–4 条），老年角色用 */
  browFurrow?: number;
  /** 抬头纹（0–1） */
  forehead?: number;
  /** 手绘裂纹（0–1），用于「脸皮裂开」类角色 */
  crack?: number;
}

const M = {
  oval:   { eye: 96,  dx: 15.5, mouth: 127, top: 48, width: 38, half: 38 },
  square: { eye: 94,  dx: 16.5, mouth: 126, top: 50, width: 36, half: 36 },
  long:   { eye: 102, dx: 14.5, mouth: 136, top: 44, width: 34, half: 33 },
  gaunt:  { eye: 96,  dx: 15,   mouth: 130, top: 48, width: 34, half: 32 },
  round:  { eye: 100, dx: 16,   mouth: 130, top: 50, width: 40, half: 40 },
  heart:  { eye: 95,  dx: 16,   mouth: 128, top: 48, width: 36, half: 36 },
  heavy:  { eye: 97,  dx: 16,   mouth: 130, top: 48, width: 40, half: 40 },
} as const;

const HEADS: Record<Bone, string> = {
  oval:   'M62 96 Q62 50 100 48 Q138 50 138 96 Q138 140 100 146 Q62 140 62 96Z',
  square: 'M65 92 Q65 53 100 51 Q135 53 135 92 L133 122 Q128 143 100 147 Q72 143 67 122Z',
  long:   'M67 92 Q67 46 100 44 Q133 46 133 92 Q133 152 100 159 Q67 152 67 92Z',
  gaunt:  'M68 95 Q68 51 100 49 Q132 51 132 95 Q128 130 117 141 L100 151 L83 141 Q72 130 68 95Z',
  round:  'M60 101 Q58 53 100 51 Q142 53 141 101 Q139 143 100 147 Q61 143 60 101Z',
  heart:  'M64 95 Q64 51 100 49 Q136 51 136 95 Q132 133 100 151 Q68 133 64 95Z',
  heavy:  'M60 99 Q60 51 100 49 Q140 51 140 99 Q140 137 121 145 Q107 153 100 153 Q93 153 79 145 Q60 137 60 99Z',
};

/**
 * 按下颌宽度微调头骨路径：只影响 y>104 的下半张脸，避免整体变形。
 * 路径均为绝对坐标的 M/L/Q/Z，两两一组，因此可以逐点处理。
 */
export function jawPath(d: string, jaw = 0): string {
  if (!jaw) return d;
  const toks = d.match(/[MLQZmlqz]|-?\d*\.?\d+/g) || [];
  let cmd = 'M';
  const pts: number[] = [];
  const out: string[] = [];
  let num = 0;
  for (const tk of toks) {
    if (/[MLQZ]/i.test(tk)) { out.push(tk); cmd = tk.toUpperCase(); num = 0; continue; }
    pts.push(parseFloat(tk));
    num++;
    const perPoint = 2;
    if (num === perPoint) {
      let x = pts[pts.length - 2], y = pts[pts.length - 1];
      const t = Math.max(0, Math.min(1, (y - 104) / 40));
      x = 100 + (x - 100) * (1 + jaw * 0.18 * t);
      out.push(x.toFixed(1) + ' ' + y.toFixed(1));
      num = 0;
    }
  }
  return out.join(' ').replace(/ ([MLQZ]) /g, ' $1 ');
}

const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export function portrait(L: Look): string {
  const m = M[L.bone];
  const u = L.uid;
  const headD = jawPath(HEADS[L.bone], L.jaw ?? 0);
  const hs = L.scale ?? 1;
  const hd = L.drop ?? 0;
  const headT = `translate(100 100) scale(${hs}) translate(-100 ${-100 + hd / (hs || 1)})`;
  const lightRight = L.light === 'right';
  const lx = lightRight ? 160 : 40;
  const halo = L.halo === null ? null : L.halo || L.accent;
  const rand = rng(7);

  const back = (() => {
    switch (L.back) {
      case 'curtain':
        return Array.from({ length: 7 }, (_, i) =>
          `<path d="M${i * 29} 0 Q${i * 29 + 12} 120 ${i * 29} 240 L${i * 29 + 29} 240 Q${i * 29 + 17} 120 ${i * 29 + 29} 0Z" fill="${i % 2 ? L.bg2 : L.bg1}" opacity=".95"/>`).join('');
      case 'blinds':
        return Array.from({ length: 11 }, (_, i) =>
          `<rect x="10" y="${6 + i * 21}" width="180" height="${6 + (i % 3) * 3}" fill="${L.bg2}" opacity="${0.2 + (i % 4) * 0.12}"/>`).join('');
      case 'rings':
        return Array.from({ length: 6 }, (_, i) =>
          `<circle cx="100" cy="98" r="${26 + i * 17}" fill="none" stroke="${L.accent}" stroke-width="${2 + (i % 2)}" opacity="${0.3 - i * 0.035}"/>`).join('');
      case 'radiator':
        return `<rect x="30" y="24" width="140" height="160" fill="#191919"/>` +
          Array.from({ length: 9 }, (_, i) => `<rect x="${36 + i * 15}" y="28" width="8" height="152" fill="${L.bg2}"/>`).join('');
      case 'palm':
        return `<path d="M26 0 Q56 74 34 240 M174 0 Q148 82 178 240" stroke="${L.bg2}" stroke-width="11" fill="none" opacity=".55"/>`;
      case 'fog':
        return `<ellipse cx="40" cy="190" rx="90" ry="30" fill="${L.key}" opacity=".07"/><ellipse cx="160" cy="120" rx="80" ry="26" fill="${L.key}" opacity=".05"/>`;
      default:
        return '';
    }
  })();

  const hairBack: Record<Hair, string> = {
    sidepart: '',
    slick: '',
    receding: '',
    bald: '',
    none: '',
    veil: `<path d="M48 92 Q42 28 100 24 Q158 28 152 92 Q170 202 142 234 Q152 150 124 114 L76 114 Q48 150 60 234 Q30 202 48 92Z" fill="${L.hairColor}" opacity=".82"/>`,
    bob: `<path d="M54 92 Q44 38 100 34 Q156 38 146 92 L150 160 Q130 152 126 120 L74 120 Q70 152 50 160Z" fill="${L.hairColor}"/>`,
    waves: `<path d="M52 96 Q42 38 100 34 Q158 38 148 96 Q162 192 138 208 Q148 150 128 116 L72 116 Q52 150 62 208 Q38 192 52 96Z" fill="${L.hairColor}"/>`,
    longgrey: `<path d="M52 96 Q38 32 100 28 Q162 32 148 96 Q172 212 138 228 Q152 152 126 118 L74 118 Q48 152 62 228 Q28 212 52 96Z" fill="${L.hairColor}" opacity=".92"/>`,
    pompadour: `<path d="M58 94 Q52 22 100 18 Q152 20 148 90 L142 58 Q120 36 100 40 Q72 38 58 60Z" fill="${L.hairColor}"/>`,
    curls: `<circle cx="60" cy="88" r="30" fill="${L.hairColor}"/><circle cx="140" cy="88" r="30" fill="${L.hairColor}"/><circle cx="74" cy="54" r="27" fill="${L.hairColor}"/><circle cx="126" cy="54" r="27" fill="${L.hairColor}"/><circle cx="100" cy="42" r="27" fill="${L.hairColor}"/>`,
    shag: `<path d="M50 100 Q38 28 100 24 Q164 30 150 100 Q166 172 140 198 Q152 142 126 114 L74 114 Q48 142 60 198 Q34 172 50 100Z" fill="${L.hairColor}"/>`,
    beehive: `<path d="M62 90 Q56 18 100 12 Q144 18 138 90 L142 64 Q120 42 100 44 Q76 42 58 64Z" fill="${L.hairColor}"/><circle cx="100" cy="16" r="19" fill="${L.hairColor}"/>`,
    ponytail: `<path d="M54 92 Q46 34 100 30 Q154 34 146 92 L150 152 Q128 152 124 116 L76 116 Q72 152 50 152Z" fill="${L.hairColor}"/><path d="M148 98 Q186 132 170 200 Q160 210 152 192 Q162 142 138 110Z" fill="${L.hairColor}"/>`,
    glam: `<path d="M50 94 Q38 26 100 22 Q162 26 150 94 Q168 150 156 184 Q142 192 136 150 L132 112 L68 112 L64 150 Q58 192 44 184 Q32 150 50 94Z" fill="${L.hairColor}"/>
      <path d="M62 124 Q54 154 64 176 M138 124 Q146 154 136 176" stroke="${L.hairColor}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
    mane: `<path d="M54 96 Q44 30 100 26 Q156 32 146 96 Q158 168 148 206 Q140 196 136 150 Q132 120 126 112 L74 112 Q68 120 64 150 Q60 196 52 206 Q42 168 54 96Z" fill="${L.hairColor}" opacity=".93"/>
      <path d="M60 120 Q56 168 62 200 M140 120 Q144 168 138 200" stroke="${L.hairColor}" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>`,
    choppy: `<path d="M56 98 Q50 30 100 26 Q152 32 146 98 L146 120 Q138 108 132 122 Q126 104 118 120 Q112 102 104 118 Q98 100 90 118 Q84 102 76 122 Q70 104 62 120Z" fill="${L.hairColor}"/>
      <path d="M60 96 Q58 60 68 46 M140 96 Q142 60 132 46" stroke="${L.hairColor}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>`,
    shaved: `<path d="M64 96 Q62 48 100 44 Q138 48 136 96 Q132 70 118 62 Q100 54 82 62 Q68 70 64 96Z" fill="${L.hairColor}" opacity=".55"/>`,
  };

  const hairFront: Record<Hair, string> = {
    sidepart: `<path d="M62 92 Q58 44 100 38 Q142 42 140 80 Q136 60 122 52 Q118 64 110 70 Q112 56 96 50 Q76 50 68 66 Q64 76 62 92Z" fill="${L.hairColor}"/>
      <path d="M110 48 Q128 56 138 74" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none"/>
      <path d="M108 50 Q112 62 106 72" stroke="#000" stroke-opacity=".35" stroke-width="1.6" fill="none"/>`,
    slick: `<path d="M64 88 Q64 44 100 40 Q136 44 136 88 Q134 64 122 54 Q104 44 78 54 Q68 64 64 88Z" fill="${L.hairColor}"/>
      <path d="M74 58 Q100 44 128 62" stroke="#fff" stroke-opacity=".2" stroke-width="3.2" fill="none"/>
      <path d="M84 54 Q90 66 84 78 M104 52 Q110 64 106 76" stroke="#000" stroke-opacity=".28" stroke-width="1.8" fill="none"/>`,
    receding: `<path d="M64 94 Q63 52 100 45 Q137 52 137 94 Q133 68 121 60 Q109 50 93 57 Q77 65 69 88 Q66 92 64 94Z" fill="${L.hairColor}" opacity=".95"/>
      <path d="M86 52 q7 6 6 14 M112 52 q-6 6 -5 13" stroke="${L.hairColor}" stroke-width="3" fill="none" opacity=".8"/>`,
    bob: `<path d="M64 90 Q60 42 100 38 Q140 42 136 90 Q128 58 100 56 Q72 58 64 90Z" fill="${L.hairColor}"/>`,
    waves: `<path d="M60 94 Q56 40 100 36 Q144 40 140 94 Q130 58 100 54 Q70 58 60 94Z" fill="${L.hairColor}"/>`,
    longgrey: `<path d="M62 92 Q58 38 100 34 Q142 38 138 92 Q128 58 100 54 Q72 58 62 92Z" fill="${L.hairColor}"/>`,
    pompadour: `<path d="M62 88 Q60 40 100 34 Q140 40 138 88 Q136 62 124 52 Q100 44 76 54 Q64 64 62 88Z" fill="${L.hairColor}"/>
      <path d="M76 54 Q100 40 126 56" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>
      <path d="M100 44 Q104 56 98 66" stroke="#000" stroke-opacity=".22" stroke-width="1.6" fill="none"/>`,
    curls: `<path d="M64 90 Q60 40 100 36 Q140 40 136 90 Q128 58 100 56 Q72 58 64 90Z" fill="${L.hairColor}"/>`,
    shag: `<path d="M60 94 Q54 42 100 36 Q146 42 140 94 Q130 56 100 50 Q70 56 60 94Z" fill="${L.hairColor}"/>
      <path d="M70 84 Q78 98 70 112 M130 84 Q122 98 130 112" stroke="${L.hairColor}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    beehive: `<path d="M64 84 Q64 44 100 40 Q136 44 136 84 Q126 56 100 54 Q74 56 64 84Z" fill="${L.hairColor}"/>`,
    ponytail: `<path d="M64 90 Q60 40 100 36 Q140 40 136 90 Q128 56 100 54 Q72 56 64 90Z" fill="${L.hairColor}"/>`,
    choppy: `<path d="M64 92 Q60 40 100 36 Q140 40 136 92 Q132 66 118 58 Q104 50 88 56 Q70 64 64 92Z" fill="${L.hairColor}"/>`,
    glam: `<path d="M62 92 Q56 34 100 30 Q144 34 138 92 Q134 60 118 52 Q104 44 84 52 Q68 60 62 92Z" fill="${L.hairColor}"/>
      <path d="M76 56 Q68 74 74 94 M100 46 Q94 66 98 88 M124 54 Q132 74 126 94" stroke="${L.hairColor}" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"/>`,
    mane: `<path d="M62 90 Q58 36 100 32 Q142 36 138 90 Q134 62 122 54 Q110 44 96 48 Q74 54 66 74 Q63 82 62 90Z" fill="${L.hairColor}"/>
      <path d="M78 60 Q84 72 78 86 M104 52 Q112 66 108 84 M120 56 Q128 70 124 88" stroke="${L.hairColor}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    shaved: '',
    veil: '',
    bald: '',
    none: '',
  };

  if (L.machine) {
    const brass = L.cloth, brass2 = L.cloth2;
    const rivets = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return `<circle cx="${(100 + Math.cos(a) * 46).toFixed(1)}" cy="${(104 + Math.sin(a) * 54).toFixed(1)}" r="2.2" fill="${brass2}" stroke="#0a090b" stroke-width=".8"/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
  <defs>
    <linearGradient id="${u}-bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${L.bg1}"/><stop offset="1" stop-color="${L.bg2}"/></linearGradient>
    <radialGradient id="${u}-vig" cx="50%" cy="44%" r="74%"><stop offset="48%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".72"/></radialGradient>
    <linearGradient id="${u}-brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${brass2}"/><stop offset=".45" stop-color="${brass}"/><stop offset="1" stop-color="${brass2}"/></linearGradient>
  </defs>
  <rect width="200" height="240" fill="url(#${u}-bg)"/>
  ${L.back === 'curtain' ? Array.from({ length: 7 }, (_, i) => `<path d="M${i * 29} 0 Q${i * 29 + 12} 120 ${i * 29} 240 L${i * 29 + 29} 240 Q${i * 29 + 17} 120 ${i * 29 + 29} 0Z" fill="${i % 2 ? L.bg2 : L.bg1}" opacity=".95"/>`).join('') : ''}
  <ellipse cx="100" cy="238" rx="78" ry="26" fill="#000" opacity=".55"/>
  <path d="M62 240 Q58 150 100 146 Q142 150 138 240Z" fill="url(#${u}-brass)"/>
  <path d="M62 240 Q58 150 100 146 Q142 150 138 240Z" fill="none" stroke="#0a090b" stroke-width="1.8"/>
  <path d="M74 196 H126 M74 210 H126" stroke="${brass2}" stroke-width="2" opacity=".7"/>
  ${rivets}
  <circle cx="100" cy="104" r="40" fill="url(#${u}-brass)" stroke="#0a090b" stroke-width="2"/>
  <circle cx="100" cy="104" r="40" fill="none" stroke="${brass2}" stroke-width="4" opacity=".55"/>
  <circle cx="100" cy="104" r="25" fill="#1a1410" stroke="${L.key}" stroke-width="2"/>
  <circle cx="100" cy="104" r="19" fill="${L.key}" opacity=".18"/>
  <path d="M100 104 L100 88" stroke="${L.key}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="100" cy="104" r="3" fill="${L.key}"/>
  <path d="M84 74 Q90 66 100 66 Q112 66 118 76" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none"/>
  <path d="M58 120 q-16 -12 -6 -30 M142 120 q16 -12 6 -30 M62 150 q-18 -6 -14 -24" stroke="#e8f4ff" stroke-opacity=".42" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M46 60 q-10 -8 -2 -18 M154 66 q10 -8 2 -18" stroke="#e8f4ff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="150" cy="56" r="18" fill="${L.key}" opacity=".07"/>
  <rect x="1" y="1" width="198" height="238" fill="none" stroke="${L.key}" stroke-opacity=".2"/>
</svg>`;
  }

  const wear = (() => {
    const body = `<path d="M36 240 Q38 186 76 170 L124 170 Q162 186 164 240Z" fill="${L.cloth}"/>`;
    const rim = `<path d="M164 240 Q162 186 124 170" stroke="${L.key}" stroke-opacity=".5" stroke-width="3" fill="none"/>`;
    const rim2 = `<path d="M36 240 Q38 186 76 170" stroke="#000" stroke-opacity=".35" stroke-width="4" fill="none"/>`;
    switch (L.wear) {
      case 'suit':
        return `${body}${rim}${rim2}
          <path d="M76 170 L100 212 L86 240 L62 194Z" fill="${L.cloth2}"/>
          <path d="M124 170 L100 212 L114 240 L138 194Z" fill="${L.cloth2}"/>
          <path d="M92 172 L100 188 L108 172 L100 166Z" fill="#f3efe6"/>
          <path d="M96 184 H104 L108 192 H92Z" fill="${L.accent}"/>
          <path d="M92 192 H108 L112 230 Q100 238 88 230Z" fill="${L.accent}"/>
          <path d="M100 192 V232" stroke="#000" stroke-opacity=".18" stroke-width="1"/>
          <path d="M86 196 L80 240 M114 196 L120 240" stroke="#000" stroke-opacity=".4" stroke-width="1.2"/>`;
      case 'tux':
        return `${body}${rim}${rim2}
          <path d="M76 170 L100 212 L86 240 L62 194Z" fill="${L.cloth2}"/>
          <path d="M124 170 L100 212 L114 240 L138 194Z" fill="${L.cloth2}"/>
          <path d="M92 168 L100 182 L108 168 L100 162Z" fill="#f6f2e8"/>
          <path d="M92 186 L84 194 L86 202 L100 198 L114 202 L116 194 L108 186 L100 190Z" fill="${L.accent}"/>
          <path d="M100 198 L100 240" stroke="#000" stroke-opacity=".22" stroke-width="1.4"/>`;
      case 'denim':
        return `${body}${rim}${rim2}
          <path d="M70 176 L100 226 L130 176 L124 204 L100 234 L76 204Z" fill="${L.cloth2}" opacity=".9"/>
          <path d="M76 172 L100 214 L124 172" fill="none" stroke="${L.cloth2}" stroke-width="4"/>
          <path d="M88 196 L100 246 L112 196" fill="#000" opacity=".0"/>
          <path d="M92 172 L100 186 L108 172 L100 166Z" fill="${L.cloth2}"/>
          <circle cx="100" cy="200" r="2" fill="${L.key}" opacity=".85"/>
          <path d="M86 210 L82 240 M114 210 L118 240" stroke="${L.cloth2}" stroke-width="1.4" stroke-dasharray="3 3"/>
          <path d="M58 196 q8 -6 16 -2 M126 194 q8 -4 16 2" stroke="${L.cloth2}" stroke-width="1.6" fill="none" opacity=".8"/>`;
      case 'sweater':
        return `${body}${rim}${rim2}
          <path d="M78 174 Q100 194 122 174 L122 186 Q100 206 78 186Z" fill="${L.cloth2}"/>
          ${Array.from({ length: 6 }, (_, i) => `<path d="M${54 + i * 18} 198 Q${58 + i * 18} 220 ${54 + i * 18} 240" stroke="${L.cloth2}" stroke-width="2" opacity=".5" fill="none"/>`).join('')}`;
      case 'bigcoat':
        return `<path d="M28 240 Q32 182 74 168 L126 168 Q168 182 172 240Z" fill="${L.cloth}"/>${rim}${rim2}
          <path d="M72 170 L100 200 L128 170 L140 194 L122 240 L78 240 L60 194Z" fill="${L.cloth2}"/>
          <path d="M100 200 L100 240" stroke="#000" stroke-opacity=".55" stroke-width="2.4"/>
          <path d="M72 178 Q100 206 128 178" stroke="#000" stroke-opacity=".3" stroke-width="2" fill="none"/>
          <circle cx="90" cy="220" r="2.6" fill="${L.key}" opacity=".7"/><circle cx="90" cy="234" r="2.6" fill="${L.key}" opacity=".7"/>`;
      case 'coat':
        return `${body}${rim}${rim2}
          <path d="M74 172 L100 204 L126 172 L134 194 L120 240 L80 240 L66 194Z" fill="${L.cloth2}"/>
          <path d="M100 204 L100 240" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
          <circle cx="92" cy="224" r="2.6" fill="${L.key}" opacity=".8"/><circle cx="92" cy="236" r="2.6" fill="${L.key}" opacity=".8"/>`;
      case 'uniform':
        return `${body}${rim}${rim2}
          <path d="M74 172 L100 204 L126 172 L130 188 L112 240 L88 240 L70 188Z" fill="${L.cloth2}"/>
          <circle cx="120" cy="214" r="8.5" fill="${L.accent}" stroke="${L.key}" stroke-width="1.4"/>
          <path d="M120 208.5 l1.7 4.2 4.4 .4 -3.3 3 1 4.3 -3.8 -2.3 -3.8 2.3 1 -4.3 -3.3 -3 4.4 -.4Z" fill="${L.key}"/>`;
      case 'robe':
        return `${body}${rim}${rim2}<path d="M76 172 Q100 194 124 172 Q140 208 128 240 L72 240 Q60 208 76 172Z" fill="${L.cloth2}"/>
          <path d="M88 178 Q100 198 112 178" stroke="${L.key}" stroke-opacity=".55" stroke-width="2" fill="none"/>`;
      case 'gown':
        return `<path d="M42 240 Q46 194 76 170 L124 170 Q154 194 158 240Z" fill="${L.cloth}"/>
          <path d="M76 170 Q100 188 124 170 Q116 198 100 202 Q84 198 76 170Z" fill="${L.cloth2}"/>
          <path d="M124 170 Q154 194 158 240" stroke="${L.key}" stroke-opacity=".45" stroke-width="3" fill="none"/>
          <path d="M44 240 Q48 196 76 172" stroke="#000" stroke-opacity=".35" stroke-width="4" fill="none"/>`;
      case 'shirt':
        return `${body}${rim}${rim2}<path d="M80 172 L100 194 L120 172" fill="none" stroke="${L.cloth2}" stroke-width="3"/>
          <path d="M92 172 L100 184 L108 172 L100 166Z" fill="${L.cloth2}"/>`;
      case 'plaid':
        return `${body}${rim}${rim2}
          <path d="M76 170 L100 198 L124 170" fill="none" stroke="${L.cloth2}" stroke-width="4"/>
          ${Array.from({ length: 9 }, (_, i) => `<path d="M${38 + i * 16} 172 V240" stroke="${L.cloth2}" stroke-width="${i % 3 === 0 ? 3 : 1.4}" opacity=".5"/>`).join('')}
          ${Array.from({ length: 4 }, (_, i) => `<path d="M36 ${186 + i * 15} H164" stroke="${L.cloth2}" stroke-width="${i % 2 ? 3 : 1.4}" opacity=".5"/>`).join('')}
          <path d="M92 172 L100 186 L108 172 L100 164Z" fill="${L.cloth2}"/>`;
      case 'scrubs':
        return `${body}${rim}${rim2}
          <path d="M76 172 L100 200 L124 172 L128 186 L112 240 L88 240 L72 186Z" fill="${L.cloth2}"/>
          <path d="M86 176 L84 240 M114 176 L116 240" stroke="#000" stroke-opacity=".2" stroke-width="1.2"/>
          <rect x="104" y="196" width="18" height="10" rx="2" fill="rgba(255,255,255,.75)"/>
          <path d="M108 199 h10 M108 202 h7" stroke="#3a6a8a" stroke-width="1"/>`;
      case 'leather':
        return `${body}${rim}${rim2}
          <path d="M74 172 L100 206 L126 172 L132 190 L118 240 L82 240 L68 190Z" fill="${L.cloth2}"/>
          <path d="M74 178 Q100 198 126 178" stroke="#000" stroke-opacity=".65" stroke-width="2" fill="none"/>
          <path d="M96 206 h8 v6 h-8Z" fill="#c9c9c9" opacity=".8"/>`;
    }
  })();

  const eyeSet = (() => {
    const ey = m.eye, dx = m.dx;
    const wide = L.eye === 'wide', narrow = L.eye === 'narrow', dead = L.eye === 'dead';
    const soft = L.eye === 'soft' || L.eye === 'sad', closed = L.eye === 'closed';
    const rx = wide ? 7.2 : soft ? 6.6 : narrow ? 5.8 : 6.1;
    const ry = wide ? 5.4 : soft ? 3.6 : narrow ? 2.2 : 2.9;
    const pupil = dead ? 2.2 : wide ? 2.6 : 2.3;
    const iris = dead ? '#120a0a' : (L.iris || L.key);
    const make = (s: number) => {
      const cx = 100 + s * dx;
      if (closed) return `<path d="M${cx - 8} ${ey} Q${cx} ${ey + 5} ${cx + 8} ${ey}" stroke="#1b1310" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      return `<g>
        <path d="M${cx - rx - 1} ${ey - 1.5} Q${cx} ${ey - ry - 3.4} ${cx + rx + 1} ${ey - 1.5} Q${cx} ${ey + ry + 1} ${cx - rx - 1} ${ey - 1.5}Z" fill="#e8ddc8"/>
        <clipPath id="${u}-eye${s}"><path d="M${cx - rx - 1} ${ey - 1.5} Q${cx} ${ey - ry - 3.4} ${cx + rx + 1} ${ey - 1.5} Q${cx} ${ey + ry + 1} ${cx - rx - 1} ${ey - 1.5}Z"/></clipPath>
        <g clip-path="url(#${u}-eye${s})">
          <circle cx="${cx - s * 0.4}" cy="${ey + 0.2}" r="${pupil + 1.6}" fill="${iris}"/>
          <circle cx="${cx - s * 0.4}" cy="${ey + 0.2}" r="${pupil}" fill="#07050a"/>
          <circle cx="${cx - s * 0.4 - 1.2}" cy="${ey - 1.5}" r="0.85" fill="#fff" opacity=".9"/>
          <path d="M${cx - rx - 2} ${ey - 5} Q${cx} ${ey - 9} ${cx + rx + 2} ${ey - 5} L${cx + rx + 2} ${ey + 7} L${cx - rx - 2} ${ey + 7}Z" fill="#2a1a12" opacity=".3"/>
        </g>
        <path d="M${cx - rx - 1.4} ${ey - 1.6} Q${cx} ${ey - ry - 4.2} ${cx + rx + 1.4} ${ey - 1.6}" stroke="#140d0b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M${cx - rx - 0.6} ${ey + 1.6} Q${cx} ${ey + ry + 1.4} ${cx + rx + 0.6} ${ey + 1.4}" stroke="#6a3e30" stroke-width="0.9" fill="none" opacity=".7"/>
        ${L.bone === 'gaunt' ? `<path d="M${cx - rx} ${ey + 5} Q${cx} ${ey + 8} ${cx + rx} ${ey + 5}" stroke="#5a3428" stroke-width="1.2" fill="none" opacity=".55"/>` : ''}
      </g>`;
    };
    return make(-1) + make(1);
  })();

  const tilt = L.brow ?? 0;
  const brows = [-1, 1].map((s) => {
    const bx = 100 + s * m.dx;
    const bi = bx - s * 9.5, bo = bx + s * 9.5;
    const yi = m.eye - 13.4 + tilt * 1.5, yo = m.eye - 14.6 - tilt * 0.6;
    return `<path d="M${bi} ${yi} Q${bx} ${Math.min(yi, yo) - 1.6} ${bo} ${yo}"
      stroke="${L.browColor || '#191110'}" stroke-width="${L.bone === 'gaunt' ? 2.6 : 3}" stroke-linecap="round" fill="none" opacity="${L.browColor ? '.7' : '.88'}"/>`;
  }).join('');

  const mouth = (() => {
    const y = m.mouth;
    switch (L.mouth) {
      case 'smile':
        return `<path d="M${88} ${y} Q100 ${y + 9} ${112} ${y}" stroke="#5c2a24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M90 ${y + 1.4} Q100 ${y + 6.4} 110 ${y + 1.4}" stroke="#f6efe2" stroke-width="1.8" fill="none" opacity=".5"/>`;
      case 'grimace':
        return `<path d="M89 ${y - 1} Q100 ${y + 2.6} 111 ${y - 1} Q110 ${y + 7.4} 100 ${y + 9.6} Q90 ${y + 7.4} 89 ${y - 1}Z" fill="#1a0707"/>
          <path d="M89.6 ${y + 0.4} Q100 ${y + 3.4} 110.4 ${y + 0.4} L110 ${y + 3.2} Q100 ${y + 6.2} 90 ${y + 3.2}Z" fill="#efe6cf"/>
          <path d="M91 ${y + 6.6} Q100 ${y + 8.4} 109 ${y + 6.6}" stroke="#7a2f2a" stroke-width="1.6" fill="none"/>
          <path d="M100 ${y + 3.6} V${y + 8.2}" stroke="#1a0707" stroke-width=".8" opacity=".55"/>`;
      case 'open':
        return `<ellipse cx="100" cy="${y + 4}" rx="6.4" ry="7.4" fill="#260c0c"/><ellipse cx="100" cy="${y + 8}" rx="3.6" ry="2.6" fill="#7a2a2a" opacity=".8"/>`;
      case 'sad':
        return `<path d="M88 ${y + 3} Q100 ${y - 3} 112 ${y + 3}" stroke="#5c2a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M92 ${y + 6} Q100 ${y + 4} 108 ${y + 6}" stroke="#000" stroke-opacity=".18" stroke-width="1.6" fill="none"/>`;
      case 'lips':
        return `<path d="M86 ${y} Q93 ${y - 5.4} 100 ${y - 1} Q107 ${y - 5.4} 114 ${y} Q107 ${y + 8} 100 ${y + 8} Q93 ${y + 8} 86 ${y}Z" fill="${L.accent}"/>
          <path d="M86 ${y} Q100 ${y + 2} 114 ${y}" stroke="#000" stroke-opacity=".32" stroke-width="1"/>
          <path d="M94 ${y + 5} Q100 ${y + 6.4} 106 ${y + 5}" stroke="#fff" stroke-opacity=".16" stroke-width="1.2" fill="none"/>
          <path d="M88 ${y + 2.4} Q100 ${y + 4.4} 112 ${y + 2.4}" stroke="#000" stroke-opacity=".18" stroke-width=".9" fill="none"/>`;
      default:
        return `<path d="M89 ${y + 1} Q100 ${y + 3} 111 ${y + 1}" stroke="#5c2a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
  })();

  const extra = (() => {
    switch (L.extra) {
      case 'gasmask':
        return `<g><path d="M66 100 Q66 128 100 132 Q134 128 134 100 L134 118 Q134 150 100 156 Q66 150 66 118Z" fill="#1b1c1f" opacity=".97"/>
          <rect x="78" y="118" width="44" height="28" rx="11" fill="#0c0d0f"/>
          <circle cx="100" cy="132" r="8.6" fill="#2a2c30"/><circle cx="100" cy="132" r="3.8" fill="#07080a"/>
          <circle cx="86" cy="116" r="5" fill="#3a3d42"/><circle cx="114" cy="116" r="5" fill="#3a3d42"/>
          <path d="M64 96 Q100 88 136 96" stroke="#000" stroke-width="5" fill="none" opacity=".45"/></g>`;
      case 'masklow':
        return `<g transform="rotate(-10 100 168)">
          <path d="M70 158 Q70 188 100 192 Q130 188 130 158 L130 150 Q100 156 70 150Z" fill="#1b1c1f" stroke="#0a090b" stroke-width="1.4" opacity=".97"/>
          <rect x="83" y="160" width="34" height="19" rx="9" fill="#0d0e10"/>
          <circle cx="100" cy="169" r="5.6" fill="#33363b"/><circle cx="100" cy="169" r="2.2" fill="#07080a"/>
          <path d="M72 154 L56 138 M128 154 L144 136" stroke="#1b1c1f" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M88 190 q12 6 24 0" stroke="#3a3d42" stroke-width="2" fill="none" opacity=".6"/></g>`;
      case 'patch':
        return `<path d="M78 88 L94 88 L92 101 L80 101Z" fill="#0a0a0c" stroke="#3a2a2a"/><path d="M73 82 L97 108" stroke="#151015" stroke-width="2.6"/>`;
      case 'shades':
        return `<g><path d="M71 89 h23 q2 10 -8.5 10 h-6 q-8.5 0 -8.5 -10Z" fill="#0b0c11"/>
          <path d="M106 89 h23 q0 10 -8.5 10 h-6 q-10.5 0 -8.5 -10Z" fill="#0b0c11"/>
          <path d="M94 91 h12" stroke="#0b0c11" stroke-width="2.4"/>
          <path d="M73 90 h19" stroke="#fff" stroke-opacity=".16" stroke-width="2"/><path d="M108 90 h18" stroke="#fff" stroke-opacity=".1" stroke-width="2"/></g>`;
      case '3dglasses':
        return `<g><rect x="69" y="87" width="27" height="15" rx="2" fill="#c8283a" opacity=".82"/>
          <rect x="104" y="87" width="27" height="15" rx="2" fill="#2a6ad0" opacity=".82"/>
          <rect x="96" y="91" width="8" height="4" fill="#3a3a3a"/><rect x="69" y="87" width="62" height="15" fill="none" stroke="#161616"/></g>`;
      case 'soot':
        return `<path d="${headD}" fill="#0c0c0b" opacity=".5"/>
          <path d="M62 96 Q62 50 100 48 Q138 50 138 96" fill="none" stroke="#000" stroke-width="7" opacity=".35"/>`;
      case 'tears':
        return `<path d="M92 102 q-2 13 0 22 M108 102 q2 13 0 22" stroke="#bfe0ff" stroke-width="2" opacity=".75" fill="none" stroke-linecap="round"/>`;
      case 'glasses':
        return `<g fill="none" stroke="#1a1a1e" stroke-width="2.4">
          <circle cx="84" cy="96" r="11.5"/><circle cx="116" cy="96" r="11.5"/>
          <path d="M95.5 96 h9 M72.5 92 l-6 -3 M127.5 92 l6 -3"/></g>
          <circle cx="84" cy="96" r="10.6" fill="#cfe6e8" opacity=".22"/><circle cx="116" cy="96" r="10.6" fill="#cfe6e8" opacity=".22"/>`;
      case 'redlens':
        return `<g fill="none" stroke="#7a2a1a" stroke-width="2.6">
          <circle cx="84" cy="96" r="11.5"/><circle cx="116" cy="96" r="11.5"/>
          <path d="M95.5 96 h9 M72.5 92 l-6 -3 M127.5 92 l6 -3"/></g>
          <circle cx="84" cy="96" r="10.4" fill="#b8341a" opacity=".52"/>
          <circle cx="116" cy="96" r="10.4" fill="#b8341a" opacity=".52"/>
          <path d="M76 91 Q80 87 87 88" stroke="#ffd8b8" stroke-opacity=".5" stroke-width="1.6" fill="none"/>
          <path d="M108 91 Q112 87 119 88" stroke="#ffd8b8" stroke-opacity=".4" stroke-width="1.6" fill="none"/>`;
      case 'blind':
        return `<path d="M70 90 Q100 84 130 90 Q132 100 128 108 Q100 114 72 108 Q68 100 70 90Z" fill="${L.skin}"/>
          <path d="M76 96 Q100 92 124 96" stroke="${L.shade}" stroke-width="1.4" fill="none" opacity=".7"/>
          <path d="M78 102 Q100 99 122 102" stroke="${L.shade}" stroke-width="1.2" fill="none" opacity=".5"/>`;
      case 'beard':
        return `<path d="M66 106 Q68 96 76 100 L78 120 Q80 146 100 152 Q120 146 122 120 L124 100 Q132 96 134 106 L132 132 Q126 158 100 162 Q74 158 68 132Z" fill="${L.hairColor}" opacity=".92"/>
          <path d="M84 132 Q100 138 116 132" stroke="#000" stroke-opacity=".28" stroke-width="2.4" fill="none"/>
          <path d="M100 136 Q100 148 100 152" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/>`;
      case 'scar':
        return `<path d="M118 74 L112 116" stroke="#8a4a44" stroke-width="1.6" opacity=".8"/>
          ${Array.from({ length: 5 }, (_, i) => `<path d="M${116 - i * 0.6} ${78 + i * 8} l5 2" stroke="#8a4a44" stroke-width="1" opacity=".7"/>`).join('')}`;
      default:
        return '';
    }
  })();

  const props = (L.props || []).map((p) => {
    switch (p) {
      case 'cup':
        return `<g transform="translate(146 194)">
          <ellipse cx="14" cy="2" rx="13" ry="3.4" fill="#2a1408"/>
          <path d="M0 0 H28 V14 Q28 28 14 28 Q0 28 0 14Z" fill="#f6f1e4" stroke="#0a090b" stroke-width="1.6"/>
          <path d="M28 5 Q38 5 36 14 Q34 21 28 19" stroke="#0a090b" stroke-width="2.4" fill="none"/>
          <path d="M4 8 V20" stroke="#fff" stroke-width="3.2" opacity=".7"/>
          <path d="M14 -6 q-5 -8 1 -15 q6 -7 -1 -15 M23 -8 q-4 -7 1 -13" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M-4 30 H34" stroke="#000" stroke-opacity=".45" stroke-width="2"/></g>`;
      case 'cherry':
        return `<g transform="translate(128 138)">
          <circle cx="0" cy="0" r="5.2" fill="#b5121f" stroke="#0a090b" stroke-width="1.2"/>
          <path d="M-1 -4 Q-8 -14 -15 -19 M1 -4 Q4 -14 -2 -23" stroke="#3f8a3a" stroke-width="1.6" fill="none"/>
          <path d="M-15 -19 q-5 6 2 9 q6 -2 1 -9" stroke="#3f8a3a" stroke-width="1.4" fill="none"/></g>`;
      case 'cig':
        return `<g transform="translate(118 126) rotate(18)"><rect width="22" height="4.6" rx="1" fill="#f2ece0" stroke="#0a090b" stroke-width="1"/>
          <rect x="18" width="4" height="4.6" fill="#d8792a"/>
          <path d="M26 2 q6 -6 3 -14 q-4 -8 2 -14" stroke="#dfe6ea" stroke-opacity=".4" stroke-width="2" fill="none"/></g>`;
      case 'log':
        return `<g transform="rotate(-8 100 200)">
          <rect x="12" y="186" width="150" height="36" rx="6" fill="#6b3f1f" stroke="#0a090b" stroke-width="1.8"/>
          <path d="M22 192 V216 M36 190 V218 M52 192 V216 M70 190 V218 M88 192 V216 M106 190 V218 M124 192 V216 M142 190 V218" stroke="#3b210f" stroke-width="1.6"/>
          <ellipse cx="162" cy="204" rx="12" ry="17" fill="#d8a96a" stroke="#0a090b" stroke-width="1.8"/>
          <ellipse cx="162" cy="204" rx="7.5" ry="11" fill="none" stroke="#8a5a2a" stroke-width="1.2"/>
          <ellipse cx="162" cy="204" rx="3.2" ry="5" fill="none" stroke="#8a5a2a"/>
          <circle cx="162" cy="204" r="1.2" fill="#8a5a2a"/></g>`;
      case 'recorder':
        return `<g transform="translate(8 198)">
          <rect width="42" height="27" rx="3" fill="#22242a" stroke="#0a090b" stroke-width="1.6"/>
          <circle cx="13" cy="14" r="7.2" fill="#3a3d46" stroke="#0a090b"/><circle cx="29" cy="14" r="7.2" fill="#3a3d46" stroke="#0a090b"/>
          <circle cx="13" cy="14" r="2.4" fill="#0a090b"/><circle cx="29" cy="14" r="2.4" fill="#0a090b"/>
          <rect x="6" y="2" width="30" height="3" fill="#c8283a"/></g>`;
      case 'key':
        return `<g transform="translate(148 212) rotate(-14)">
          <rect width="21" height="15" fill="${L.key}" stroke="#0a090b" stroke-width="1.4"/>
          <circle cx="10.5" cy="7" r="2.2" fill="#0a090b"/></g>`;
      case 'can':
        return `<g transform="translate(22 200)">
          <rect width="20" height="32" rx="3" fill="#c9d3dd" stroke="#0a090b" stroke-width="1.4"/>
          <rect y="6" width="20" height="12" fill="#1e3a8a"/>
          <path d="M4 6 h12" stroke="#fff" stroke-opacity=".45"/></g>`;
      case 'note':
        return `<g transform="translate(126 60)" fill="${L.key}" opacity=".85">
          <path d="M0 4 q6 -6 12 0 q-6 6 -12 0"/><path d="M4 -2 v10 M14 -4 v14" stroke="${L.key}" stroke-width="1.6" fill="none"/></g>
          <g transform="translate(64 44)" fill="${L.key}" opacity=".5"><path d="M0 4 q5 -5 10 0 q-5 5 -10 0"/></g>`;
      case 'coins':
        return Array.from({ length: 7 }, (_, i) =>
          `<circle cx="${26 + (i % 4) * 46}" cy="${190 + (i % 3) * 18}" r="6" fill="${L.accent}" stroke="#0a090b" stroke-width="1.1" opacity=".9"/>`).join('');
      case 'glove':
        return `<path d="M126 214 q10 -10 18 -2 q6 8 -2 12 l-12 8Z" fill="#e8e4da" stroke="#0a090b" stroke-width="1.4"/>`;
      case 'plastic':
        return `<g opacity="${L.plastic ?? .5}">
          <path d="M2 240 Q2 196 40 184 Q74 172 100 180 Q128 172 160 184 Q198 196 198 240Z" fill="#cfe8ff" fill-opacity=".07" stroke="#dff2ff" stroke-opacity=".34" stroke-width="1"/>
          <path d="M26 238 Q24 206 54 196 M174 238 Q176 206 146 196" stroke="#fff" stroke-opacity=".22" stroke-width="1.6" fill="none"/>
          <path d="M70 210 Q80 204 92 209 M112 209 Q124 204 134 210" stroke="#fff" stroke-opacity=".18" stroke-width="1.2" fill="none"/></g>`;
      case 'ball':
        return `<g transform="translate(158 178)">
          <circle cx="0" cy="0" r="30" fill="${L.key}" opacity=".14"/>
          <circle cx="0" cy="0" r="16" fill="${L.key}" opacity=".34"/>
          <circle cx="0" cy="0" r="8.5" fill="#fff8d0" opacity=".95"/>
          <circle cx="0" cy="0" r="8.5" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/></g>`;
      case 'dust':
        return `<g transform="translate(0 0)">
          <path d="M64 150 q-14 -18 2 -34 q14 -16 -2 -32" stroke="${L.key}" stroke-opacity=".5" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M136 150 q14 -18 -2 -34 q-14 -16 2 -32" stroke="${L.key}" stroke-opacity=".45" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M92 168 q-10 -12 1 -24 M110 168 q8 -12 -1 -22" stroke="${L.key}" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>
          <circle cx="150" cy="72" r="20" fill="${L.key}" opacity=".08"/></g>`;
      case 'crown':
        return `<g transform="translate(100 50) scale(.82)">
          <path d="M-19 2 Q0 6 19 2" stroke="#d8b45a" stroke-width="2.6" fill="none"/>
          <path d="M-19 2 l0 -7 M-10 3 l0 -9 M0 3.4 l0 -11 M10 3 l0 -9 M19 2 l0 -7" stroke="#d8b45a" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="0" cy="-9" r="2.2" fill="#fff6c8"/><circle cx="-10" cy="-7" r="1.5" fill="#fff6c8"/><circle cx="10" cy="-7" r="1.5" fill="#fff6c8"/>
          <circle cx="-19" cy="-6" r="1.3" fill="#fff6c8"/><circle cx="19" cy="-6" r="1.3" fill="#fff6c8"/></g>`;
      case 'bulb':
        return `<g transform="translate(100 132)">
          <ellipse cx="0" cy="0" rx="5" ry="6.4" fill="#fff6c0" opacity=".95"/>
          <circle cx="-1.4" cy="-1.4" r="1.8" fill="#fff" opacity=".9"/>
          <ellipse cx="0" cy="0" rx="22" ry="20" fill="${L.key}" opacity=".16"/></g>`;
      default:
        return '';
    }
  }).join('');

  const grain = Array.from({ length: 80 }, () => {
    const x = rand() * 200, y = rand() * 240, r = rand() * 0.85 + 0.2;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(rand() * 0.085).toFixed(3)}"/>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="${u}-bg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="${L.bg1}"/><stop offset="1" stop-color="${L.bg2}"/>
    </linearGradient>
    <radialGradient id="${u}-vig" cx="50%" cy="44%" r="74%">
      <stop offset="48%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".72"/>
    </radialGradient>
    <radialGradient id="${u}-key" cx="${lightRight ? '80%' : '20%'}" cy="16%" r="62%">
      <stop offset="0" stop-color="${L.key}" stop-opacity=".3"/><stop offset="1" stop-color="${L.key}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${u}-neck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".04"/>
    </linearGradient>
    <clipPath id="${u}-face"><path d="${headD}"/></clipPath>
    <linearGradient id="${u}-shade" x1="${lightRight ? '0.3' : '0.7'}" y1="0" x2="${lightRight ? '1' : '0'}" y2="0.35">
      <stop offset="0" stop-color="${L.shade}" stop-opacity="0"/>
      <stop offset="0.62" stop-color="${L.shade}" stop-opacity=".16"/>
      <stop offset="1" stop-color="${L.shade}" stop-opacity=".5"/>
    </linearGradient>
    <linearGradient id="${u}-rim" x1="${lightRight ? '1' : '0'}" y1="0" x2="${lightRight ? '0.4' : '0.6'}" y2="0.5">
      <stop offset="0" stop-color="${L.key}" stop-opacity=".22"/>
      <stop offset="1" stop-color="${L.key}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="200" height="240" fill="url(#${u}-bg)"/>
  ${back}
  ${halo ? `<circle cx="100" cy="94" r="64" fill="none" stroke="${halo}" stroke-opacity=".26" stroke-width="1.4"/>` : ''}
  <rect width="200" height="240" fill="url(#${u}-key)"/>

  <ellipse cx="100" cy="240" rx="84" ry="26" fill="#000" opacity=".5"/>
  ${wear}
  <path d="M91 130 L89.6 176 L110.4 176 L109 130Z" fill="${L.skin}"/>
  <path d="M90.5 130 L89 176 L111 176 L109.5 130Z" fill="url(#${u}-neck)"/>
  <path d="M89 176 q6 -7 11 -7 q5 0 11 7" fill="${L.shade}" opacity=".35"/>
  <path d="M86 176 Q100 184 114 176 L112 182 Q100 190 88 182Z" fill="#000" opacity=".35"/>

  <g transform="${headT}">
  ${hairBack[L.hair]}
  <path d="${headD}" fill="${L.skin}"/>
  ${L.edge ? `<path d="${headD}" fill="none" stroke="${L.key}" stroke-width="7" stroke-opacity="${L.edge * 0.45}" clip-path="url(#${u}-face)"/>` : ''}
  <g clip-path="url(#${u}-face)">
    <rect x="40" y="30" width="120" height="140" fill="url(#${u}-shade)"/>
    <rect x="40" y="30" width="120" height="140" fill="url(#${u}-rim)"/>
    ${L.forehead ? Array.from({ length: 3 }, (_, i) => `<path d="M${82 - i * 3} ${64 + i * 7 + (L.browFurrow ? 4 : 0)} Q100 ${60 + i * 7 + (L.browFurrow ? 4 : 0)} ${118 + i * 3} ${64 + i * 7 + (L.browFurrow ? 4 : 0)}" stroke="${L.shade}" stroke-width="1.5" fill="none" opacity="${(.34 - i * .06) * L.forehead}"/>`).join('') : ''}
    <path d="M${lightRight ? 92 : 108} 74 Q${lightRight ? 90 : 110} 92 ${lightRight ? 94 : 106} 104" stroke="${L.shade}" stroke-width="5" fill="none" opacity=".3" stroke-linecap="round"/>
    <path d="M82 ${m.eye + 16} Q${86} ${m.eye + 22} 84 ${m.eye + 30} M118 ${m.eye + 16} Q114 ${m.eye + 22} 116 ${m.eye + 30}" stroke="${L.shade}" stroke-width="1.6" fill="none" opacity=".3"/>
    <path d="M78 146 Q100 156 122 146" stroke="${L.shade}" stroke-width="7" fill="none" opacity=".16"/>
  </g>
  <g transform="translate(${100 + (lightRight ? -1 : 1) * (m.half - 2)} 100)">
    <path d="M0 -6.4 q${lightRight ? -5.4 : 5.4} 2.6 ${lightRight ? -4.4 : 4.4} 6.6 q0.6 5 ${lightRight ? 4.4 : -4.4} 6.2" fill="${L.skin}" stroke="${L.shade}" stroke-width=".9" stroke-opacity=".55"/>
    <path d="M0 -3.6 q${lightRight ? 2.4 : -2.4} 3.4 0 7.2" stroke="${L.shade}" stroke-width="1.1" fill="none" opacity=".55"/>
  </g>

  ${hairFront[L.hair]}
  ${brows}
  ${eyeSet}
  <path d="M100 ${m.eye + 4} Q96.6 ${m.eye + 15} 95 ${m.eye + 21} Q100 ${m.eye + 24} 105 ${m.eye + 21} Q103.4 ${m.eye + 15} 100 ${m.eye + 4}" fill="${L.shade}" opacity=".4"/>
  <path d="M95 ${m.eye + 21} q5 3 10 0" stroke="#000" stroke-opacity=".35" stroke-width="1" fill="none"/>
  <path d="M92 ${m.mouth - 8} Q88 ${m.mouth - 2} 90 ${m.mouth + 4} M108 ${m.mouth - 8} Q112 ${m.mouth - 2} 110 ${m.mouth + 4}" stroke="${L.shade}" stroke-width="1.4" fill="none" opacity=".34"/>
  ${mouth}
  ${extra}
  </g>
  ${props}

  ${L.tint ? `<g transform="${headT}"><path d="${headD}" fill="${L.tint}" opacity=".14" clip-path="url(#${u}-face)"/></g>` : ''}
  ${L.crack ? `<g transform="${headT}" clip-path="url(#${u}-face)">
    <path d="M86 114 Q83 128 85 144" stroke="#08060a" stroke-width="${1.8 + L.crack * 2.2}" fill="none" stroke-linecap="round"/>
    <path d="M85 144 Q84 152 85 158" stroke="#08060a" stroke-width="${0.9 + L.crack * 1.2}" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M85 120 l5 -2 M85 132 l5 1 M84 150 l-4 2" stroke="#08060a" stroke-width="${0.8 + L.crack * 0.8}" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M86 114 Q83 128 85 144" stroke="#fff2e6" stroke-width=".8" fill="none" opacity=".7" transform="translate(1.5 0)"/>
  </g>` : ''}
  ${L.dim ? `<rect width="200" height="240" fill="#000" opacity="${L.dim}"/>` : ''}
  <rect width="200" height="240" fill="url(#${u}-vig)"/>
  ${grain}
  <rect x="1" y="1" width="198" height="238" fill="none" stroke="${L.key}" stroke-opacity=".2"/>
</svg>`;
}
