/**
 * 生成可读版 PDF：用 @napi-rs/canvas 渲染整页（CJK 字体可靠），再由 pdf-lib 组装成 PDF。
 * 页面单位用 pt（A4 595x842），内部按 2x 超采样后缩回，保证 PDF 里放大也清晰。
 */
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

GlobalFonts.registerFromPath('/tmp/fonts/NotoSansCJKsc.ttf', 'Sans');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSerifCJKsc.ttf', 'Serif');

const W = 595, H = 842, SS = 2;
const rows = JSON.parse(fs.readFileSync('/tmp/audit.json', 'utf8'));
const uris = JSON.parse(fs.readFileSync('/tmp/uris.json', 'utf8'));

const C = {
  paper: '#0b0b0e', panel: '#15151a', ink: '#ece9e2', dim: '#9d988f',
  gold: '#d8b45a', red: '#d43a4a', line: 'rgba(255,255,255,0.10)',
};
const U = { tp:['双峰','#c8283a'], md:['穆赫兰道','#d03a9a'], bv:['蓝丝绒','#3a5ee0'], wh:['我心狂野','#f08a1c'],
  lh:['妖夜慌踪','#e0a82e'], eh:['橡皮头','#b4b4b4'], em:['象人','#b89a6a'], du:['沙丘','#d8a04a'],
  ss:['史崔特先生','#7da83a'], ie:['内陆帝国','#bcb83a'] };
const G = { A:['A','#3f8a5a'], B:['B','#a8890f'], C:['C','#c46a1a'], D:['D','#c8283a'] };

let ctx, page, pageNo = 0;
const pages = [];

function newPage() {
  const c = createCanvas(W * SS, H * SS);
  ctx = c.getContext('2d');
  ctx.scale(SS, SS);
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  // 顶部细线 + 页脚
  ctx.strokeStyle = C.line; ctx.lineWidth = 0.6;
  pageNo += 1;
  return c;
}
function endPage(c) {
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.font = '7px Sans';
  ctx.fillText('Lynchian Character Match · Art Direction Bible v1.0', 40, H - 26);
  ctx.textAlign = 'right';
  ctx.fillText(String(pageNo).padStart(2, '0'), W - 40, H - 26);
  ctx.textAlign = 'left';
  pages.push(c.toBuffer('image/png'));
}

/* ---------- 文本工具 ---------- */
function font(size, family = 'Sans', weight = 400) {
  ctx.font = `${weight} ${size}px ${family}`;
}
function measure(s, size, family = 'Sans', weight = 400) {
  font(size, family, weight); return ctx.measureText(s).width;
}
// 按字符/单词断行，支持 CJK
function wrap(text, maxW, size, family = 'Sans', weight = 400) {
  font(size, family, weight);
  const out = []; let line = '';
  const tokens = text.match(/[\u3000-\u9fff\uff00-\uffef]|[A-Za-z0-9'’.,;:!?()\-—/·]+|\s+/g) || [];
  for (const t of tokens) {
    const test = line + t;
    if (ctx.measureText(test).width > maxW && line.trim()) {
      out.push(line.trimEnd()); line = t.trimStart();
    } else line = test;
  }
  if (line.trim()) out.push(line.trimEnd());
  return out;
}
function drawText(text, x, y, { size = 9, family = 'Sans', weight = 400, color = C.ink, maxW = 400, lh = 1.6 } = {}) {
  const lines = wrap(text, maxW, size, family, weight);
  font(size, family, weight); ctx.fillStyle = color;
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh));
  return y + lines.length * size * lh;
}
function rule(y, color = C.line) { ctx.strokeStyle = color; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke(); }

/* ---------- 图像缓存 ---------- */
const imgCache = new Map();
async function img(uri, w, h) {
  const key = uri.slice(-60);
  if (!imgCache.has(key)) {
    const buf = Buffer.from(uri.split(',')[1], 'utf8');
    const svg = decodeURIComponent(buf.toString('utf8'));
    const png = await sharp(Buffer.from(svg)).resize(Math.round(w * 2), Math.round(h * 2)).png().toBuffer();
    imgCache.set(key, await loadImage(png));
  }
  return imgCache.get(key);
}

/* ---------- 组件 ---------- */
function kicker(txt, y = 56) {
  font(7.5, 'Sans', 600); ctx.fillStyle = C.gold;
  ctx.fillText(txt.toUpperCase(), 40, y);
  ctx.strokeStyle = C.gold; ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(40, y + 6); ctx.lineTo(W - 40, y + 6); ctx.stroke(); ctx.globalAlpha = 1;
}
function title(txt, y, size = 32, color = C.ink) {
  return drawText(txt, 40, y, { size, family: 'Serif', weight: 500, color, maxW: W - 80, lh: 1.22 });
}
function h2(txt, y) {
  font(9, 'Sans', 700); ctx.fillStyle = C.red;
  ctx.fillText('§', 40, y);
  return drawText(txt, 52, y, { size: 17, family: 'Serif', weight: 600, maxW: W - 100, lh: 1.3 }) + 6;
}
function badge(g, x, y, r = 9) {
  const [ch, col] = G[g];
  ctx.strokeStyle = col; ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x - r, y - r, r * 2, r * 2, 4); ctx.fill(); ctx.stroke();
  font(r * 1.1, 'Serif', 700); ctx.fillStyle = col; ctx.textAlign = 'center';
  ctx.fillText(ch, x, y + r * 0.38); ctx.textAlign = 'left';
}

/* ================= 页面：封面 ================= */
{
  const c = newPage();
  // 背景光晕
  const g = ctx.createRadialGradient(W * .8, 40, 10, W * .8, 40, 460);
  g.addColorStop(0, 'rgba(200,40,58,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const g2 = ctx.createRadialGradient(0, 300, 10, 0, 300, 380);
  g2.addColorStop(0, 'rgba(72,191,216,.14)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 700);

  kicker('Lynchian Character Match · Art Direction Bible · v1.0', 72);
  let y = 118;
  y = drawText('林奇角色美术圣经', 40, y, { size: 46, family: 'Serif', weight: 600, maxW: W - 80, lh: 1.15 });
  y = drawText('70 位角色的审计、重定调与重绘规范', 40, y + 6, { size: 24, family: 'Serif', weight: 400, color: C.red, maxW: W - 80, lh: 1.3 });
  y = drawText('这份文档回答一个问题：为什么这套卡“像林奇，却不像那些具体的人”。我们把 70 位角色逐一对照原著造型锚点，给出骨相、光影、服装与道具的量化修正，并用同一套可参数化的头像系统给出每一位角色的重绘概念图。', 40, y + 16, { size: 9.6, color: '#c9c4bb', maxW: 460, lh: 1.85 });

  // 数据条
  const stats = [
    ['70 / 70', '角色全覆盖'], ['13', 'P0 优先重绘'], ['21', 'C+D 需换模板'], ['49', 'A+B 可保留构图'],
  ];
  let sx = 40;
  stats.forEach(([n, t]) => {
    font(7, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(t, sx, y + 64);
    font(26, 'Serif', 600); ctx.fillStyle = C.ink; ctx.fillText(n, sx, y + 44);
    sx += 122;
  });

  // 概念条
  const ids = ['cooper','laura','bob','audrey','frank','loglady','mystery','dougie','leland','henry'];
  for (let i = 0; i < ids.length; i++) {
    const im = await img(uris.con[ids[i]], 48, 57.6);
    ctx.drawImage(im, 40 + i * 50.5, y + 86, 48, 57.6);
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.strokeRect(40 + i * 50.5, y + 86, 48, 57.6);
  }
  ctx.fillStyle = C.dim; font(7.2, 'Sans');
  ctx.fillText('概念稿：Cooper / Laura / BOB / Audrey / Frank / Log Lady / Mystery Man / Dougie / Leland / Henry', 40, y + 158);

  rule(y + 180);
  drawText('设计系统：Lynchian Portrait Standard v2 · 7 种骨相 × 11 种服装语法 × 6 种背景 × 主光方向与色温', 40, y + 200, { size: 8.4, color: C.dim, maxW: W - 80 });
  drawText('参考：《双峰》《与火同行》《回归》《穆赫兰道》《蓝丝绒》《我心狂野》《妖夜慌踪》《橡皮头》《象人》《沙丘》(1984)《史崔特先生的故事》《内陆帝国》及 Twin Peaks Wiki、Wikipedia 相关条目与服装解析。角色版权归原作者与制片方，本文档仅用于同人游戏美术方向讨论。', 40, y + 218, { size: 7.4, color: '#7d7873', maxW: W - 80, lh: 1.75 });
  endPage(c);
}

/* ================= 页面：诊断 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('01 · Diagnosis', y); y += 26;
  y = h2('诊断：不是画得不好，是“不像那个人”', y + 14);
  y = drawText('现有 70 张立绘共享一套干净的矢量语言与统一描边，作为游戏素材是合格的。但作为林奇角色的肖像，它们系统性地犯了三个错误 —— 这也是你一眼看出“库珀像女性”的原因。', 40, y + 4, { size: 9.4, color: '#c9c4bb', maxW: W - 80, lh: 1.85 });

  // 对比图
  const cw = 116, ch = 139;
  y += 14;
  ctx.fillStyle = '#111114'; ctx.fillRect(40, y, 250, 190); ctx.fillRect(305, y, 250, 190);
  ctx.drawImage(await img(uris.cur['cooper'], cw, ch), 60, y + 14, cw, ch);
  ctx.drawImage(await img(uris.con['cooper'], cw, ch), 325, y + 14, cw, ch);
  font(7, 'Sans', 700); ctx.fillStyle = C.dim; ctx.fillText('现状 v1 · 共用一张脸', 184, y + 26);
  ctx.fillStyle = C.gold; ctx.fillText('重绘 v2 · 骨相先行', 449, y + 26);
  drawText('同一个椭圆模板，只改发型与颜色，性别与年龄都被抹平。', 184, y + 44, { size: 7.4, color: '#a8a29a', maxW: 92, lh: 1.6 });
  drawText('先定骨相，再叠光影、服装与道具，同脸才能不同魂。', 449, y + 44, { size: 7.4, color: '#a8a29a', maxW: 92, lh: 1.6 });
  y += 208;

  const errs = [
    ['① 骨相单一', '所有头共用一张对称椭圆，只换发型与颜色。', '性别、年龄、种族被抹平：库珀读成女性，巨人读成外星人。', '7 种骨相模板 + 眉眼距 / 下颌角 / 颈长参数化。'],
    ['② 符号直译', '塑料包裹 → 透明雨衣罩脸；独臂 → 刺青画在完整手臂。', '关键叙事被反着读，恐怖变可爱。', '每个符号都由原著出处反推可见形态，并标注转译理由。'],
    ['③ 无摄影语言', '背景平涂，光从正前方平均照亮，所有角色同一亮度。', '冷蓝侧光、红幕逆光、霓虹底光全部缺席，情绪不在。', '每张卡定义主光方向 + 色温 + 明暗比，像剧照一样打灯。'],
  ];
  errs.forEach(([t, m, bad, fix], i) => {
    const top = y + i * 88;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 78);
    font(8.6, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(t, 52, top + 18);
    drawText(m, 52, top + 32, { size: 7.2, color: '#b9b3aa', maxW: 220, lh: 1.55 });
    drawText(bad, 290, top + 32, { size: 7.2, color: '#c98a8a', maxW: 130, lh: 1.55 });
    drawText(fix, 432, top + 32, { size: 7.2, color: '#a8c9a8', maxW: 112, lh: 1.55 });
  });
  y += errs.length * 88 + 10;

  y = h2('评级分布', y + 16);
  const cnt = { A:0,B:0,C:0,D:0 }; rows.forEach(r => cnt[r.grade]++);
  const desc = { A:'立即可保留：结构与识别度都成立', B:'小改：保留构图，修正 1–2 处关键识别点', C:'重绘：骨相 / 比例 / 服装语法有误', D:'推倒重做：角色读错或关键符号缺失' };
  ['A','B','C','D'].forEach((g, i) => {
    const ty = y + 14 + i * 26;
    font(7.6, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(`${g} 级 · ${desc[g]}`, 40, ty);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(268, ty - 6, 220, 5);
    ctx.fillStyle = G[g][1]; ctx.fillRect(268, ty - 6, 220 * cnt[g] / rows.length, 5);
    font(8, 'Sans', 700); ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.fillText(String(cnt[g]), W - 40, ty); ctx.textAlign = 'left';
  });
  endPage(c);
}

/* ================= 页面：设计系统 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('02 · The System', y); y += 26;
  y = h2('Lynchian Portrait Standard v2', y + 14);
  y = drawText('不是换一张新画，而是换一套可参数化的肖像语法。每个角色 = 骨相 × 光影 × 服装语法 × 道具 × 背景五层叠加，同一套代码渲染 70 位角色，既互不相同，又共享同一个电影宇宙。', 40, y + 4, { size: 9.4, color: '#c9c4bb', maxW: W - 80, lh: 1.85 });

  const layers = [
    ['L1 骨相', 'oval / square / long / gaunt / round / heart / heavy（7 种），决定眼位、嘴位、下颌角。', '库珀的方下颌、巨人的长脸、BOB 的瘦削颊骨、男爵的厚重 —— “像不像”的第一层。'],
    ['L2 光影', '主光方向 + 色温（冷蓝 / 暖橙 / 红 / 霓虹）+ 明暗比 3:1–8:1 + 顶光 / 底光。', '林奇的恐怖来自“光的方向不对”：BOB 是底光，劳拉是冷月光，红房间只有顶光。'],
    ['L3 服装', 'suit / tux / denim / sweater / coat / bigcoat / uniform / gown / robe / shirt / leather（11 种），带翻领、领带、纽扣、肩章。', '牛仔夹克不是蓝色块，是缝线与磨损；FBI 西装必须有白衬衫与窄领带。'],
    ['L4 道具', '咖啡 / 樱桃 / 原木 / 录音机 / 钥匙 / 气罐 / 音符 / 金币 / 香烟 / 灯泡。', '道具是角色的“动词”：库珀在听、奥黛丽在打结、弗兰克在吸、杰弗里斯在蒸。'],
    ['L5 背景', '红幕 / 百叶窗 / 同心圆 / 暖气片 / 棕榈 / 雾（6 种），全部低饱和压暗。', '背景永远比人物暗 2 档，只提供空间线索，不抢戏。'],
  ];
  y += 16;
  layers.forEach(([t, a, b], i) => {
    const top = y + i * 74;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 64);
    font(8.4, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(t, 52, top + 20);
    drawText(a, 128, top + 14, { size: 7.3, color: '#c2bcb3', maxW: 205, lh: 1.6 });
    drawText(b, 348, top + 14, { size: 7.3, color: '#a8a29a', maxW: 196, lh: 1.6 });
  });
  y += layers.length * 74 + 6;

  y = h2('渲染与 NFT 级资产规范', y + 24);
  const spec = [
    ['画幅', '主卡 200×240（5:6），头像安全区 160×160；导出 1024×1229 PNG'],
    ['色彩', 'sRGB；每张卡限定 5 色锚点（肤色 / 发色 / 服装 / 强调 / 主光），全局 24 色'],
    ['描边', '外轮廓 1.6–2.0，内结构 1.0–1.4；统一 INK #0a090b，禁止纯黑填充'],
    ['光照', '单一主光 + 环境补光，明暗比不低于 3:1；每张必须有 1 个高光点'],
    ['纹理', '叠 70–90 颗 0.2–0.9px 噪点，透明度 ≤9%，模拟胶片颗粒'],
    ['命名', 'lynch/<universe>/<char-id>/v2，元数据含 canon 出处与设计稿版本'],
  ];
  spec.forEach(([k, v], i) => {
    const ty = y + 14 + i * 30;
    font(7.4, 'Sans', 600); ctx.fillStyle = C.gold; ctx.fillText(k, 40, ty);
    drawText(v, 96, ty, { size: 7.4, color: '#c2bcb3', maxW: 450, lh: 1.4 });
    if (i < spec.length - 1) { ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.moveTo(40, ty + 12); ctx.lineTo(W - 40, ty + 12); ctx.stroke(); }
  });
  endPage(c);
}

/* ================= P0 画廊 ================= */
{
  const p0 = rows.filter(r => r.P === 0);
  const perPage = 9;
  for (let p = 0; p < Math.ceil(p0.length / perPage); p++) {
    await null;
    const c = newPage();
    let y = 62;
    kicker(p === 0 ? '03 · Priority Zero' : '03 · Priority Zero (cont.)', y); y += 26;
    y = h2('P0 焦点：13 张必须最先改的脸', y + 14);
    y = drawText('这 13 位是“角色读错”的重灾区 —— 性别、物种、身份或关键符号出错，决定了整套卡的第一印象。', 40, y + 4, { size: 9.2, color: '#c9c4bb', maxW: W - 80, lh: 1.8 });
    y += 14;
    const slice = p0.slice(p * perPage, p * perPage + perPage);
    for (let i = 0; i < slice.length; i++) {
      const r = slice[i];
      const col = i % 3, row = Math.floor(i / 3);
      const x = 40 + col * 172, top = y + row * 210;
      const im = await img(uris.con[r.id], 108, 129.6);
      ctx.drawImage(im, x, top, 108, 129.6);
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = .6; ctx.strokeRect(x, top, 108, 129.6);
      font(9, 'Serif', 600); ctx.fillStyle = C.ink; ctx.fillText(r.zh, x, top + 143);
      font(6.6, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(r.en.slice(0, 26), x, top + 153);
      font(6.4, 'Sans', 600); ctx.fillStyle = U[r.u][1]; ctx.fillText(U[r.u][0] + ' · P0', x, top + 163);
      drawText(r.fix.split('。')[0] + '。', x, top + 174, { size: 6.3, color: '#a8a29a', maxW: 158, lh: 1.55 });
    }
    endPage(c);
  }
}

/* ================= 70 位逐卡 ================= */
{
  const perPage = 2;
  for (let p = 0; p < Math.ceil(rows.length / perPage); p++) {
    await null;
    const c = newPage();
    let y = 54;
    kicker(p === 0 ? '04 · Full Roster · 70 characters' : '04 · Full Roster (cont.)', y);
    if (p === 0) {
      y += 22;
      y = h2('全部 70 位 · 逐卡审计', y + 10);
      y = drawText('每张卡：左侧现状 v1（当前游戏内的 SVG 立绘），右侧重绘 v2 概念；下方为原著锚点、当前问题、重绘指令与风格签。', 40, y + 2, { size: 8.4, color: '#c9c4bb', maxW: W - 80, lh: 1.7 });
    }
    y += 16;
    const slice = rows.slice(p * perPage, p * perPage + perPage);
    for (const r of slice) {
      const imW = 112, imH = 134.4;
      // 抬头
      font(15, 'Serif', 600); ctx.fillStyle = C.ink;
      ctx.fillText(r.zh, 40, y + 12);
      const tw = measure(r.zh, 15, 'Serif', 600);
      font(8, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(r.en, 40 + tw + 8, y + 12);
      badge(r.grade, W - 46, y + 5, 8);
      font(7, 'Sans', 600); ctx.fillStyle = U[r.u][1];
      ctx.fillText(`${U[r.u][0]} · P${r.P}`, W - 108, y + 12);
      ctx.textAlign = 'left';

      // 图
      ctx.drawImage(await img(uris.cur[r.id], imW, imH), 40, y + 22, imW, imH);
      ctx.drawImage(await img(uris.con[r.id], imW, imH), 160, y + 22, imW, imH);
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = .6;
      ctx.strokeRect(40, y + 22, imW, imH); ctx.strokeRect(160, y + 22, imW, imH);
      font(6.2, 'Sans', 600); ctx.fillStyle = C.dim; ctx.fillText('现状 v1', 44, y + 32);
      ctx.fillStyle = C.gold; ctx.fillText('重绘 v2', 164, y + 32);

      // 文本列（右侧）
      const tx = 288, tw2 = W - 40 - tx;
      let ty = y + 30;
      const field = (label, val, color) => {
        font(6.3, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(label, tx, ty);
        ty = drawText(val, tx, ty + 9, { size: 6.9, color, maxW: tw2, lh: 1.62 }) + 7;
      };
      field('原著锚点', r.canon, '#c2bcb3');
      field('当前问题', r.flaw, '#cf9c9c');
      field('重绘指令', r.fix, '#a9c7a9');
      font(6.8, 'Serif', 400); ctx.fillStyle = '#8f8a82';
      ctx.fillText('风格签 · ' + r.style, tx, ty);
      y += imH + 46;
      if (r !== slice[slice.length - 1]) rule(y - 12);
    }
    endPage(c);
  }
}

/* ================= 路线图 + 结语 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('05 · Roadmap', y); y += 26;
  y = h2('重绘计划：三轮，先做“脸”，再做“光”', y + 14);
  y = drawText('按“识别度收益 / 工作量”排序。每轮都以可验收的清单结束，而不是“感觉差不多了”。', 40, y + 4, { size: 9, color: '#c9c4bb', maxW: W - 80, lh: 1.8 }) + 12;

  const R = [
    ['Round 1\n1–2 周', '骨架重做 · 13 位 P0', ['先建立 7 种骨相模板与 11 种服装语法组件库，再套用 P0 名单', '库珀 / C 先生 / 道吉：同一模板的三种“魂”', '验收：不看名字，13 张图给 5 位《双峰》观众盲测，正确识别 ≥ 4/5']],
    ['Round 2\n2–3 周', '光与场景 · 28 位 P1', ['把“平光卡通”换成“剧照打光”，背景统一压暗 2 档', '红房间系列统一顶光与红幕；穆赫兰道统一冷蓝；蓝丝绒统一红侧光', '验收：缩到 120px 仍能靠光的方向区分作品']],
    ['Round 3\n1–2 周', '收尾与资产化 · 29 位 P2', ['补齐非人卡（猫头鹰 / 沙虫 / 婴儿）与群像（兔子 / 老夫妇）', '导出 1024×1229、160×160 头像、透明底三层版本', '验收：70 张全部通过色板 / 描边 / 噪点三项自动检查']],
  ];
  R.forEach(([w, t, items], i) => {
    const top = y + i * 148;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 136);
    font(9, 'Serif', 600); ctx.fillStyle = C.red;
    w.split('\n').forEach((l, k) => ctx.fillText(l, 54, top + 22 + k * 13));
    font(9.4, 'Sans', 700); ctx.fillStyle = C.ink; ctx.fillText(t, 132, top + 22);
    let iy = top + 40;
    items.forEach(it => { iy = drawText('· ' + it, 132, iy, { size: 7.3, color: '#c2bcb3', maxW: 400, lh: 1.62 }) + 2; });
  });
  y += R.length * 148 + 4;

  y = h2('落地方式（不改动现有玩法）', y + 20);
  y = drawText('这套系统可以直接替换 src/art/chars*.tsx 中的 Art 函数：每个 Look 对象渲染成一个组件，仍由 <symbol>/<use> 挂到卡上，不触碰 Game.tsx / Memory.tsx / Quiz.tsx 的任何逻辑。这也是本轮只交付设计方案、不动代码的原因：先把“像不像”定下来，再批量替换。', 40, y + 4, { size: 8.6, color: '#c9c4bb', maxW: W - 80, lh: 1.85 });

  y = h2('结语：恐怖来自“准确”', y + 26);
  y = drawText('林奇的角色从来不是怪物展，而是“你认识的人突然不对了”。库珀的咖啡、奥黛丽的樱桃梗、弗兰克的气罐、木头女士的原木 —— 这些道具之所以可怕，是因为它们先让你相信这个人真的存在。这份文档的全部工作，只是把“真的存在”这件事，重新画准。', 40, y + 4, { size: 9.4, color: '#c9c4bb', maxW: W - 80, lh: 1.9 });

  rule(H - 92);
  drawText('Lynchian Character Match · Art Direction Bible v1.0 · 70 位角色 / 10 个林奇宇宙 / 13 位 P0 · 设计系统：Lynchian Portrait Standard v2', 40, H - 74, { size: 7, color: '#7d7873', maxW: W - 80, lh: 1.6 });
  drawText('交互版（含筛选与搜索）见同目录 lynchian-character-art-bible-v1.html。', 40, H - 58, { size: 7, color: C.gold, maxW: W - 80 });
  endPage(c);
}

/* ---------- 组装 PDF ---------- */
const doc = await PDFDocument.create();
doc.setTitle('林奇角色美术圣经 · 70 位角色的审计、重定调与重绘规范');
doc.setAuthor('Lynchian Character Match · Art Direction');
doc.setSubject('Character art audit and redesign system for 70 David Lynch characters');
for (const buf of pages) {
  const png = await doc.embedPng(buf);
  const page = doc.addPage([W, H]);
  page.drawImage(png, { x: 0, y: 0, width: W, height: H });
}
const out = await doc.save();
fs.writeFileSync('/tmp/bible.pdf', out);
console.log('pages', pages.length, 'bytes', out.length);
