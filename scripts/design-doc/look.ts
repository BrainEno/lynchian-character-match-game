/**
 * “Lynchian Portrait Standard v2” 参数化概念渲染器（纯字符串输出，无 React）。
 * 目标：在 200x240 卡片尺寸下做到 骨骼差异 / 明暗结构 / 服装语法 / 角色识别度，
 * 而不是“换发型换脸”。所有 id 以 uid 前缀，保证 70 张内联到同一页不串色。
 */

export type Bone = 'oval' | 'square' | 'long' | 'gaunt' | 'round' | 'heart' | 'heavy';
export type Hair =
  | 'sidepart' | 'slick' | 'bob' | 'waves' | 'longgrey' | 'pompadour' | 'receding'
  | 'curls' | 'bald' | 'shag' | 'beehive' | 'ponytail' | 'veil' | 'none';
export type Wear = 'suit' | 'tux' | 'denim' | 'sweater' | 'coat' | 'uniform' | 'robe' | 'gown' | 'shirt' | 'leather' | 'bigcoat';
export type Extra = 'gasmask' | 'patch' | 'shades' | '3dglasses' | 'soot' | 'tears' | 'beard' | 'scar' | 'glasses' | 'blind' | 'none';
export type Prop = 'cup' | 'cherry' | 'log' | 'recorder' | 'key' | 'can' | 'note' | 'coins' | 'glove' | 'cig' | 'bulb' | 'none';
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
}

const M = {
  oval:   { eye: 96,  dx: 15.5, mouth: 127, top: 48, width: 38 },
  square: { eye: 94,  dx: 16.5, mouth: 126, top: 50, width: 36 },
  long:   { eye: 102, dx: 14.5, mouth: 136, top: 44, width: 34 },
  gaunt:  { eye: 96,  dx: 15,   mouth: 130, top: 48, width: 34 },
  round:  { eye: 100, dx: 16,   mouth: 130, top: 50, width: 40 },
  heart:  { eye: 95,  dx: 16,   mouth: 128, top: 48, width: 36 },
  heavy:  { eye: 97,  dx: 16,   mouth: 130, top: 48, width: 40 },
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

const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export function portrait(L: Look): string {
  const m = M[L.bone];
  const u = L.uid;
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
  };

  const hairFront: Record<Hair, string> = {
    sidepart: `<path d="M62 92 Q58 44 100 38 Q142 42 140 80 Q136 60 122 52 Q118 64 110 70 Q112 56 96 50 Q76 50 68 66 Q64 76 62 92Z" fill="${L.hairColor}"/>
      <path d="M110 48 Q128 56 138 74" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none"/>
      <path d="M108 50 Q112 62 106 72" stroke="#000" stroke-opacity=".35" stroke-width="1.6" fill="none"/>`,
    slick: `<path d="M64 88 Q64 44 100 40 Q136 44 136 88 Q134 64 122 54 Q104 44 78 54 Q68 64 64 88Z" fill="${L.hairColor}"/>
      <path d="M74 58 Q100 44 128 62" stroke="#fff" stroke-opacity=".2" stroke-width="3.2" fill="none"/>
      <path d="M84 54 Q90 66 84 78 M104 52 Q110 64 106 76" stroke="#000" stroke-opacity=".28" stroke-width="1.8" fill="none"/>`,
    receding: `<path d="M62 96 Q58 46 100 42 Q142 46 138 96 Q140 74 136 62 Q120 58 110 64 Q100 50 84 60 Q70 68 62 96Z" fill="${L.hairColor}" opacity=".95"/>
      <path d="M62 96 Q66 78 76 70 M138 96 Q134 78 124 70" stroke="${L.hairColor}" stroke-width="5" fill="none" opacity=".85"/>`,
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
    veil: '',
    bald: '',
    none: '',
  };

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
          <path d="M76 174 L100 208 L124 174" fill="none" stroke="${L.cloth2}" stroke-width="5"/>
          <path d="M92 174 L100 188 L108 174 L100 168Z" fill="${L.cloth2}"/>
          <circle cx="100" cy="202" r="2" fill="${L.key}" opacity=".85"/>
          <path d="M86 212 L82 240 M114 212 L118 240" stroke="${L.cloth2}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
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
    const rx = wide ? 8 : soft ? 7.4 : narrow ? 6.4 : 6.8;
    const ry = wide ? 6 : soft ? 4 : narrow ? 2.4 : 3.2;
    const pupil = dead ? 2.2 : wide ? 2.6 : 2.3;
    const iris = dead ? '#0b0708' : L.key;
    const make = (s: number) => {
      const cx = 100 + s * dx;
      if (closed) return `<path d="M${cx - 8} ${ey} Q${cx} ${ey + 5} ${cx + 8} ${ey}" stroke="#1b1310" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      return `<g>
        <path d="M${cx - rx - 1} ${ey - 1.5} Q${cx} ${ey - ry - 3.4} ${cx + rx + 1} ${ey - 1.5} Q${cx} ${ey + ry + 1} ${cx - rx - 1} ${ey - 1.5}Z" fill="#efe5d4"/>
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
    return `<path d="M${bx - 10.5} ${(m.eye - 13) + tilt * 0.5} Q${bx} ${m.eye - 17.5 - tilt} ${bx + 10.5} ${m.eye - 14 + tilt * 0.4}"
      stroke="#191110" stroke-width="${L.bone === 'gaunt' ? 3 : 3.4}" stroke-linecap="round" fill="none" opacity=".9"/>`;
  }).join('');

  const mouth = (() => {
    const y = m.mouth;
    switch (L.mouth) {
      case 'smile':
        return `<path d="M${88} ${y} Q100 ${y + 9} ${112} ${y}" stroke="#5c2a24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M90 ${y + 1.4} Q100 ${y + 6.4} 110 ${y + 1.4}" stroke="#f6efe2" stroke-width="1.8" fill="none" opacity=".5"/>`;
      case 'grimace':
        return `<path d="M87 ${y - 2} Q100 ${y} 113 ${y - 2} Q112 ${y + 10} 100 ${y + 11.5} Q88 ${y + 10} 87 ${y - 2}Z" fill="#240b0b"/>
          <path d="M88.5 ${y + 0.5} H111.5 M88.5 ${y + 4} H111.5 M88.5 ${y + 7.5} H111.5" stroke="#e8dfc8" stroke-width="0.85" opacity=".8"/>`;
      case 'open':
        return `<ellipse cx="100" cy="${y + 4}" rx="6.4" ry="7.4" fill="#260c0c"/><ellipse cx="100" cy="${y + 8}" rx="3.6" ry="2.6" fill="#7a2a2a" opacity=".8"/>`;
      case 'sad':
        return `<path d="M88 ${y + 3} Q100 ${y - 3} 112 ${y + 3}" stroke="#5c2a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M92 ${y + 6} Q100 ${y + 4} 108 ${y + 6}" stroke="#000" stroke-opacity=".18" stroke-width="1.6" fill="none"/>`;
      case 'lips':
        return `<path d="M86 ${y} Q93 ${y - 5.4} 100 ${y - 1} Q107 ${y - 5.4} 114 ${y} Q107 ${y + 8} 100 ${y + 8} Q93 ${y + 8} 86 ${y}Z" fill="${L.accent}"/>
          <path d="M86 ${y} Q100 ${y + 2} 114 ${y}" stroke="#000" stroke-opacity=".32" stroke-width="1"/>
          <path d="M94 ${y + 5} Q100 ${y + 6.4} 106 ${y + 5}" stroke="#fff" stroke-opacity=".22" stroke-width="1.2" fill="none"/>`;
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
        return `<path d="${HEADS[L.bone]}" fill="#0c0c0b" opacity=".5"/>
          <path d="M62 96 Q62 50 100 48 Q138 50 138 96" fill="none" stroke="#000" stroke-width="7" opacity=".35"/>`;
      case 'tears':
        return `<path d="M92 102 q-2 13 0 22 M108 102 q2 13 0 22" stroke="#bfe0ff" stroke-width="2" opacity=".75" fill="none" stroke-linecap="round"/>`;
      case 'glasses':
        return `<g fill="none" stroke="#1a1a1e" stroke-width="2.4">
          <circle cx="84" cy="96" r="11.5"/><circle cx="116" cy="96" r="11.5"/>
          <path d="M95.5 96 h9 M72.5 92 l-6 -3 M127.5 92 l6 -3"/></g>
          <circle cx="84" cy="96" r="10.6" fill="#cfe6e8" opacity=".22"/><circle cx="116" cy="96" r="10.6" fill="#cfe6e8" opacity=".22"/>`;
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
        return `<g transform="translate(126 114)">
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
    <clipPath id="${u}-face"><path d="${HEADS[L.bone]}"/></clipPath>
  </defs>

  <rect width="200" height="240" fill="url(#${u}-bg)"/>
  ${back}
  ${halo ? `<circle cx="100" cy="94" r="64" fill="none" stroke="${halo}" stroke-opacity=".26" stroke-width="1.4"/>` : ''}
  <rect width="200" height="240" fill="url(#${u}-key)"/>

  <ellipse cx="100" cy="240" rx="84" ry="26" fill="#000" opacity=".5"/>
  ${wear}
  <path d="M89 132 L86 178 L114 178 L111 132Z" fill="${L.skin}"/>
  <path d="M89 132 L86 178 L114 178 L111 132Z" fill="url(#${u}-neck)"/>
  <path d="M86 176 Q100 184 114 176 L112 182 Q100 190 88 182Z" fill="#000" opacity=".35"/>

  ${hairBack[L.hair]}
  <path d="${HEADS[L.bone]}" fill="${L.skin}"/>
  <g clip-path="url(#${u}-face)">
    <path d="M100 46 Q142 50 142 100 Q142 144 100 152 L100 46Z" fill="${L.shade}" opacity=".34"/>
    <path d="M100 46 Q124 64 120 104 Q118 140 100 152 L100 46Z" fill="${L.shade}" opacity=".2"/>
    <path d="M${lightRight ? 92 : 108} 74 Q${lightRight ? 90 : 110} 92 ${lightRight ? 94 : 106} 104" stroke="${L.shade}" stroke-width="5" fill="none" opacity=".3" stroke-linecap="round"/>
    <path d="M82 ${m.eye + 16} Q${86} ${m.eye + 22} 84 ${m.eye + 30} M118 ${m.eye + 16} Q114 ${m.eye + 22} 116 ${m.eye + 30}" stroke="${L.shade}" stroke-width="1.6" fill="none" opacity=".3"/>
    <path d="M78 146 Q100 156 122 146" stroke="${L.shade}" stroke-width="7" fill="none" opacity=".16"/>
  </g>
  <ellipse cx="${lightRight ? 60 : 140}" cy="102" rx="4.6" ry="7.6" fill="${L.skin}"/>
  <path d="M${lightRight ? 60 : 140} 98 q3.4 3 0 9" stroke="#000" stroke-opacity=".32" fill="none"/>

  ${hairFront[L.hair]}
  ${brows}
  ${eyeSet}
  <path d="M100 ${m.eye + 4} Q96.6 ${m.eye + 15} 95 ${m.eye + 21} Q100 ${m.eye + 24} 105 ${m.eye + 21} Q103.4 ${m.eye + 15} 100 ${m.eye + 4}" fill="${L.shade}" opacity=".4"/>
  <path d="M95 ${m.eye + 21} q5 3 10 0" stroke="#000" stroke-opacity=".35" stroke-width="1" fill="none"/>
  <path d="M92 ${m.mouth - 8} Q88 ${m.mouth - 2} 90 ${m.mouth + 4} M108 ${m.mouth - 8} Q112 ${m.mouth - 2} 110 ${m.mouth + 4}" stroke="${L.shade}" stroke-width="1.4" fill="none" opacity=".34"/>
  ${mouth}
  ${extra}
  ${props}

  <rect width="200" height="240" fill="url(#${u}-vig)"/>
  ${grain}
  <rect x="1" y="1" width="198" height="238" fill="none" stroke="${L.key}" stroke-opacity=".2"/>
</svg>`;
}
