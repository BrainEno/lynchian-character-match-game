// 生成应用图标（PNG）：深红房间 + 闪电连线。无需第三方依赖，仅使用 Node 内置的 zlib。
// 用法：node scripts/make-icon.mjs <输出路径> [尺寸=1024]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const out = process.argv[2] ?? 'public/icon.png';
const N = Number(process.argv[3] ?? 1024);
const px = new Float32Array(N * N * 4);

const clamp = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + (b - a) * t;
function blend(x, y, rgb, alpha) {
  const i = (y * N + x) * 4;
  px[i] = mix(px[i], rgb[0], alpha);
  px[i + 1] = mix(px[i + 1], rgb[1], alpha);
  px[i + 2] = mix(px[i + 2], rgb[2], alpha);
  px[i + 3] = Math.max(px[i + 3], alpha);
}
const segDist = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
};
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];

// 背景：径向渐变（深红到近黑）
const c1 = rgb('#5c0a14'), c0 = rgb('#060204');
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    const d = Math.hypot(x / N - 0.5, y / N - 0.46) / 0.75;
    const t = clamp(1 - d);
    const i = (y * N + x) * 4;
    px[i] = mix(c0[0], c1[0], t);
    px[i + 1] = mix(c0[1], c1[1], t);
    px[i + 2] = mix(c0[2], c1[2], t);
    px[i + 3] = 1;
  }

// 红色帷幕条纹（底部）
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    const stripe = Math.floor(x / (N / 12)) % 2 === 0 ? rgb('#7c0d16') : rgb('#4a050c');
    const yy = y / N;
    if (yy > 0.7) blend(x, y, stripe, 0.55 * clamp((yy - 0.7) / 0.3));
  }

// 圆角方框（外框）
const inset = N * 0.14, r = N * 0.08;
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    const qx = Math.max(Math.abs(x - N / 2) - (N / 2 - inset - r), 0);
    const qy = Math.max(Math.abs(y - N / 2) - (N / 2 - inset - r), 0);
    const d = Math.hypot(qx, qy) - r;
    const edge = clamp(0.5 - d / 3);
    const ring = clamp(1 - Math.abs(d + N * 0.012) / (N * 0.006));
    if (ring > 0) blend(x, y, rgb('#ff5a5a'), ring * 0.9);
    void edge;
  }

// 闪电连线（白色，带红色辉光）
const pts = [
  [0.27, 0.3], [0.5, 0.3], [0.38, 0.5], [0.62, 0.5], [0.44, 0.73],
].map(([a, b]) => [a * N, b * N]);
const bolt = (x, y, w, col, a) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const minx = Math.floor(Math.min(ax, bx) - w * 3), maxx = Math.ceil(Math.max(ax, bx) + w * 3);
    const miny = Math.floor(Math.min(ay, by) - w * 3), maxy = Math.ceil(Math.max(ay, by) + w * 3);
    if (x < minx || x > maxx || y < miny || y > maxy) continue;
    const d = segDist(x, y, ax, ay, bx, by);
    const v = clamp(1 - (d - w) / 1.5);
    if (v > 0) blend(x, y, col, v * a);
  }
};
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    bolt(x, y, N * 0.03, rgb('#ff5a5a'), 0.35);
    bolt(x, y, N * 0.012, rgb('#ffffff'), 1);
  }

// 编码为 PNG（8 位 RGBA）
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
    raw[o] = Math.round(clamp(px[i]) * 255);
    raw[o + 1] = Math.round(clamp(px[i + 1]) * 255);
    raw[o + 2] = Math.round(clamp(px[i + 2]) * 255);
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
