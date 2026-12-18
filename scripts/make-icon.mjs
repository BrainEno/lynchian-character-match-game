// 生成应用图标（PNG）：红丝绒帷幕 + 一对人像卡 + 匹配电光。
//
// 设计目标（以专业图标设计标准打磨）：
//   1. 单一焦点：两张叠放的人像卡 + 一道连接它们的电光，第一眼就能读懂「连连看」
//   2. 高对比剪影：米白卡片 × 深红丝绒，缩到 16px 仍有清晰轮廓
//   3. 近看有质感：投影 → 卡面渐变 → 顶部高光 → 深红描边 → 人物剪影 → 领结
//   4. 全部用距离场（SDF）绘制：任意尺寸边缘抗锯齿，缩放不失真
//
// 无需第三方依赖，仅使用 Node 内置的 zlib。
// 用法：node scripts/make-icon.mjs <输出路径> [尺寸=1024]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const out = process.argv[2] ?? 'public/icon.png';
const N = Number(process.argv[3] ?? 1024);
const px = new Float32Array(N * N * 4);

/* ---------- 基础数学 ---------- */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const segDist = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
};
/** 椭圆距离场近似（对图标尺度足够精确） */
const ell = (lx, ly, cx, cy, rx, ry) => (Math.hypot((lx - cx) / rx, (ly - cy) / ry) - 1) * Math.min(rx, ry);
const box2 = (lx, ly, cx, cy, hw, hh) => Math.max(Math.abs(lx - cx) - hw, Math.abs(ly - cy) - hh);
/** 圆角矩形距离场 */
const rbox = (lx, ly, cx, cy, hw, hh, r) => {
  const qx = Math.abs(lx - cx) - (hw - r);
  const qy = Math.abs(ly - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
/** 确定性噪声（胶片颗粒） */
const hash = (n) => {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
};

/* ---------- 像素操作 ---------- */
function setPx(x, y, col, alpha) {
  const i = (y * N + x) * 4;
  px[i] = mix(px[i], col[0], alpha);
  px[i + 1] = mix(px[i + 1], col[1], alpha);
  px[i + 2] = mix(px[i + 2], col[2], alpha);
  px[i + 3] = 1;
}
function darken(x, y, a) {
  const i = (y * N + x) * 4;
  const f = 1 - a;
  px[i] *= f;
  px[i + 1] *= f;
  px[i + 2] *= f;
}
function addGlow(x, y, col, a) {
  if (a <= 0) return;
  const i = (y * N + x) * 4;
  px[i] = Math.min(1, px[i] + col[0] * a);
  px[i + 1] = Math.min(1, px[i + 1] + col[1] * a);
  px[i + 2] = Math.min(1, px[i + 2] + col[2] * a);
}

/* ---------- 调色板 ---------- */
const BG_CORE = rgb('#96131e'); // 中心舞台光
const BG_MID = rgb('#42070e');
const BG_EDGE = rgb('#0b0204');
const FACE_TOP = rgb('#f3ead6');
const FACE_BOT = rgb('#dccfb4');
const BORDER_TOP = rgb('#c22033');
const BORDER_BOT = rgb('#7a0c15');
const HAIRLINE = rgb('#d8b45a'); // 卡面内侧金线
const BUST_TOP = rgb('#240b11');
const BUST_BOT = rgb('#0d0407');
const BUST_RIM = rgb('#57161e'); // 轮廓受光

/* ---------- 构图（归一化坐标） ----------
   两张人像卡一左一右轻微交叠（左前右后、反向小角度呈 V 形张开），
   电光折线只穿过两卡之间的接缝处，避开人物头部，保证剪影始终清晰。 */
const CARD_HW = 0.168; // 卡片半宽
const CARD_HH = 0.215; // 卡片半高
const CARD_R = 0.07 * (CARD_HW * 2); // 圆角与游戏内卡片比例一致
const CARD_ANG = (8 * Math.PI) / 180;
const BACK = { cx: 0.7, cy: 0.515, ang: CARD_ANG }; // 右后
const FRONT = { cx: 0.3, cy: 0.485, ang: -CARD_ANG }; // 左前
/** 主电弧：不规则碎形电弧——从左卡出发，在两卡间的暗色通道里细密折跳、落到右卡上。
    折点不等距、角度不规则（避免读成字母），线细到不吞掉剪影，光晕负责"放电"感 */
const BOLT = [
  [0.468, 0.435],
  [0.486, 0.462],
  [0.462, 0.478],
  [0.495, 0.505],
  [0.477, 0.532],
  [0.515, 0.556],
  [0.498, 0.585],
  [0.54, 0.608],
  [0.578, 0.632],
];
/** 分叉：从主电弧中段岔出一小股（闪电的标志性特征），更细更暗 */
const BOLT2 = [
  [0.477, 0.532],
  [0.448, 0.562],
  [0.456, 0.595],
];

/* ---------- 1. 背景：红丝绒帷幕 ---------- */
{
  const folds = 9;
  const [fx, fy] = [0.5, 0.4];
  for (let y = 0; y < N; y++) {
    const v = y / N;
    for (let x = 0; x < N; x++) {
      const u = x / N;
      // 三段径向渐变：中心舞台光 → 中间红 → 四角近黑
      const d = Math.hypot((u - fx) * 1.06, (v - fy) * 1.22) / 0.72;
      let col = mix3(BG_CORE, BG_MID, sstep(0.08, 0.5, d));
      col = mix3(col, BG_EDGE, sstep(0.5, 1.0, d));
      // 帷幕竖褶：余弦脊线，带轻微 S 形相位
      const phase = (u * folds + 0.22 + 0.05 * Math.sin(v * 3.1)) * Math.PI * 2;
      const ridge = 0.5 + 0.5 * Math.cos(phase);
      const shade = 0.78 + 0.44 * ridge ** 1.3;
      col = [col[0] * shade, col[1] * shade, col[2] * shade];
      const i = (y * N + x) * 4;
      px[i] = clamp01(col[0]);
      px[i + 1] = clamp01(col[1]);
      px[i + 2] = clamp01(col[2]);
      px[i + 3] = 1;
    }
  }
  // 顶部剧场追光
  for (let y = 0; y < N * 0.6; y++) {
    const v = y / N;
    for (let x = 0; x < N; x++) {
      const u = x / N;
      const g = Math.exp(-(((u - 0.5) / 0.46) ** 2 + ((v - 0.04) / 0.32) ** 2));
      addGlow(x, y, [1, 0.88, 0.75], 0.14 * g);
    }
  }
  // 舞台地面压暗
  for (let y = Math.floor(N * 0.78); y < N; y++) {
    const f = 1 - 0.3 * sstep(0.78, 1, y / N);
    for (let x = 0; x < N; x++) darken(x, y, 1 - f);
  }
}

/* ---------- 2. 卡片投影 ---------- */
function drawShadow(card) {
  const Cx = card.cx * N;
  const Cy = card.cy * N;
  const HW = CARD_HW * N;
  const HH = CARD_HH * N;
  const R = CARD_R * N;
  const c = Math.cos(card.ang);
  const s = Math.sin(card.ang);
  const ox = 0.018 * N;
  const oy = 0.03 * N;
  const ext = Math.abs(c) * HW + Math.abs(s) * HH + R + 0.075 * N;
  const x0 = Math.max(0, Math.floor(Cx + ox - ext));
  const x1 = Math.min(N - 1, Math.ceil(Cx + ox + ext));
  const y0 = Math.max(0, Math.floor(Cy + oy - ext));
  const y1 = Math.min(N - 1, Math.ceil(Cy + oy + ext));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const lx = x - (Cx + ox);
      const ly = y - (Cy + oy);
      const rx = lx * c + ly * s;
      const ry = -lx * s + ly * c;
      const qx = Math.abs(rx) - (HW - R);
      const qy = Math.abs(ry) - (HH - R);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
      if (d > 0.075 * N) continue;
      const a = 0.55 * (1 - sstep(-0.006 * N, 0.065 * N, d));
      if (a > 0.004) darken(x, y, a);
    }
  }
}

/* ---------- 3. 卡片本体（描边 / 卡面 / 高光 / 剪影 / 领结） ---------- */
function drawCard(card) {
  const Cx = card.cx * N;
  const Cy = card.cy * N;
  const HW = CARD_HW * N;
  const HH = CARD_HH * N;
  const R = CARD_R * N;
  const c = Math.cos(card.ang);
  const s = Math.sin(card.ang);
  const t = 0.07 * HW; // 描边厚度 ≈ 卡宽的 3.5%
  const hair = Math.max(1.1, 0.0022 * N);
  const ext = Math.abs(c) * HW + Math.abs(s) * HH + R + 2;
  const x0 = Math.max(0, Math.floor(Cx - ext));
  const x1 = Math.min(N - 1, Math.ceil(Cx + ext));
  const y0 = Math.max(0, Math.floor(Cy - ext));
  const y1 = Math.min(N - 1, Math.ceil(Cy + ext));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const lx = x - Cx;
      const ly = y - Cy;
      const rx = lx * c + ly * s;
      const ry = -lx * s + ly * c;
      const qx = Math.abs(rx) - (HW - R);
      const qy = Math.abs(ry) - (HH - R);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
      if (d > 1.6) continue;
      const cov = sstep(1.4, -1.4, d);
      if (cov <= 0) continue;

      const bv = clamp01((ry + HH) / (2 * HH)); // 0 上 → 1 下
      let col;
      let isFace = false;
      if (d > -t) {
        col = mix3(BORDER_TOP, BORDER_BOT, bv); // 深红描边
      } else {
        isFace = true;
        col = mix3(FACE_TOP, FACE_BOT, bv); // 米白卡面渐变
        const gloss = 0.09 * (1 - sstep(0, 0.62, bv)); // 顶部柔光
        col = [Math.min(1, col[0] + gloss), Math.min(1, col[1] + gloss), Math.min(1, col[2] + gloss)];
      }
      if (isFace && d <= -t && d > -t - hair) col = mix3(col, HAIRLINE, 0.4); // 金线

      // 人物胸像剪影：头像字形 = 圆头 + 短颈 + 平顶宽肩（外角圆滑下垂、被卡底裁切），
      // 各段互相咬合无缝隙，小尺寸下也读得出「人像卡」而不是棋子或雪人
      if (d < -t - 1) {
        const head = ell(rx, ry, 0, -0.3 * HH, 0.3 * HW, 0.27 * HH);
        const neck = box2(rx, ry, 0, 0, 0.16 * HW, 0.1 * HH);
        const body = rbox(rx, ry, 0, 0.68 * HH, 0.9 * HW, 0.62 * HH, 0.26 * HH);
        const bust = Math.min(head, Math.min(neck, body));
        if (bust < 0) {
          const gv = clamp01((ry + 0.4 * HH) / (1.1 * HH));
          let hcol = mix3(BUST_TOP, BUST_BOT, gv);
          // 右侧轮廓受光：渐变横跨整个头肩，避免出现生硬的明暗接缝
          hcol = mix3(hcol, BUST_RIM, 0.16 * sstep(-0.05 * HW, 0.3 * HW, rx));
          col = hcol;
        }
      }

      // 顶部棱线高光（玻璃感）：叠加在颜色上，避免随后的 setPx 覆盖
      const bevel = 0.18 * (1 - sstep(0, 0.05 * HH, ry + HH)) * cov;
      col = [Math.min(1, col[0] + bevel), Math.min(1, col[1] + bevel), Math.min(1, col[2] + bevel)];

      setPx(x, y, col, cov);
    }
  }
}

/* ---------- 4. 匹配电光（叠在卡片之上） ---------- */
function drawArc(path, w, k) {
  const pts = path.map(([u, v]) => [u * N, v * N]);
  const rimW = Math.max(1.5, w * 0.45); // 深色描边：让白核在米白卡面上也清晰
  const pad = 0.2 * N; // 光晕衰减半径，避免包围盒裁掉外晕
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - pad));
  const x1 = Math.min(N - 1, Math.ceil(Math.max(...xs) + pad));
  const y0 = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const y1 = Math.min(N - 1, Math.ceil(Math.max(...ys) + pad));
  const sM = 0.036 * N;
  const sW = 0.085 * N;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      let d = Infinity;
      for (let i = 0; i < pts.length - 1; i++) {
        d = Math.min(d, segDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
      }
      const core = 1 - sstep(w - 1.2, w + 0.4, d);
      const rim = (1 - core) * (1 - sstep(w, w + rimW, d));
      const gM = Math.exp(-(d * d) / (2 * sM * sM));
      const gW = Math.exp(-(d * d) / (2 * sW * sW));
      if (core < 0.003 && rim < 0.01 && gW < 0.004) continue;
      addGlow(x, y, [1, 0.14, 0.08], 0.32 * gW * k); // 深红外晕
      addGlow(x, y, [1, 0.42, 0.16], 0.5 * gM * k); // 橙红中晕
      if (rim > 0) darken(x, y, 0.6 * rim); // 深色描边：任何底色上都衬得出白核
      addGlow(x, y, [1, 0.97, 0.92], 0.96 * core); // 白热核心
    }
  }
}
function drawBolt() {
  drawArc(BOLT, 0.008 * N, 1); // 主电弧（细）
  drawArc(BOLT2, 0.0055 * N, 0.65); // 分叉
  // 端点放电火花：电弧咬住卡片处的光点。白核强度随底层亮度自适应——
  // 暗底上白热醒目，米白卡面上只留暖光晕，避免糊成白色光斑
  for (const [u, v] of [BOLT[0], BOLT[BOLT.length - 1]]) {
    const cx = u * N;
    const cy = v * N;
    const r = 0.038 * N;
    const s = 0.015 * N;
    for (let y = Math.max(0, (cy - r) | 0); y <= Math.min(N - 1, (cy + r) | 0); y++) {
      for (let x = Math.max(0, (cx - r) | 0); x <= Math.min(N - 1, (cx + r) | 0); x++) {
        const rr = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (rr > r * r) continue;
        const e = Math.exp(-rr / (2 * s * s));
        const p = (y * N + x) * 4;
        const luma = 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
        const dark = Math.max(0, 1 - luma * 1.7); // 0=亮底(米白) 1=暗底
        addGlow(x, y, [1, 0.3, 0.1], 0.32 * e);
        addGlow(x, y, [1, 0.98, 0.9], 0.6 * e * e * dark);
      }
    }
  }
}

/* ---------- 绘制顺序：投影(后) → 后卡 → 投影(前) → 前卡 → 电光 ---------- */
drawShadow(BACK);
drawCard(BACK);
drawShadow(FRONT);
drawCard(FRONT);
drawBolt();

/* ---------- 整体收尾：暗角 + 边缘 + 胶片颗粒 ---------- */
for (let y = 0; y < N; y++) {
  const v = y / N;
  for (let x = 0; x < N; x++) {
    const u = x / N;
    const r = Math.hypot(u - 0.5, v - 0.5) / 0.7071;
    const vig = 1 - 0.46 * sstep(0.52, 1.02, r);
    const e = Math.min(x, y, N - 1 - x, N - 1 - y) / N;
    const edge = 0.8 + 0.2 * sstep(0, 0.013, e);
    const f = vig * edge;
    const i = (y * N + x) * 4;
    const grain = (hash(i) - 0.5) * 0.03;
    px[i] = clamp01(px[i] * f + grain);
    px[i + 1] = clamp01(px[i + 1] * f + grain);
    px[i + 2] = clamp01(px[i + 2] * f + grain);
  }
}

/* ---------- 编码为 PNG（8 位 RGBA） ---------- */
const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    const o = y * (N * 4 + 1) + 1 + x * 4;
    raw[o] = Math.round(clamp01(px[i]) * 255);
    raw[o + 1] = Math.round(clamp01(px[i + 1]) * 255);
    raw[o + 2] = Math.round(clamp01(px[i + 2]) * 255);
    raw[o + 3] = 255;
  }
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0);
ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
writeFileSync(out, png);
console.log(`wrote ${out} (${N}x${N}, ${png.length} bytes)`);
