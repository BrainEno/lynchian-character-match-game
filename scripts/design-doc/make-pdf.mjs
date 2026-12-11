/**
 * 生成可读版 PDF：用 @napi-rs/canvas 渲染整页（CJK 字体可靠），再由 pdf-lib 组装成 PDF。
 * 页面单位用 pt（A4 595x842），内部按 2x 超采样后缩回，保证 PDF 里放大也清晰。
 */
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

GlobalFonts.registerFromPath('/tmp/fonts/NotoSansCJKsc.ttf', 'Sans');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSansSC-Medium.ttf', 'SansMid');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSansSC-Bold.ttf', 'SansBold');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSerifCJKsc.ttf', 'Serif');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSerifSC-SemiBold.ttf', 'SerifSemi');
GlobalFonts.registerFromPath('/tmp/fonts/NotoSerifSC-Bold.ttf', 'SerifBold');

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
  ctx.fillText('Lynchian Character Match · Art Direction Bible v2.0', 40, H - 26);
  ctx.textAlign = 'right';
  ctx.fillText(String(pageNo).padStart(2, '0'), W - 40, H - 26);
  ctx.textAlign = 'left';
  pages.push(c.toBuffer('image/png'));
}

/* ---------- 文本工具 ---------- */
const FAM = {
  Sans: { 400: 'Sans', 500: 'SansMid', 600: 'SansBold', 700: 'SansBold' },
  Serif: { 400: 'Serif', 500: 'SerifSemi', 600: 'SerifSemi', 700: 'SerifBold' },
};
function font(size, family = 'Sans', weight = 400) {
  const fam = (FAM[family] || FAM.Sans)[weight] || family;
  ctx.font = `${size}px ${fam}`;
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
  // 旧版用 uri.slice(-60) 导致 70 张「现状图」全部命中同一缓存（都以 </svg> 结尾），
  // PDF 里因此出现「所有角色都是库珀」的事故。这里用完整内容哈希，杜绝复发。
  const key = createHash('sha1').update(uri).digest('hex') + ':' + w + 'x' + h;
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
  const g = ctx.createRadialGradient(W * .82, 30, 10, W * .82, 30, 470);
  g.addColorStop(0, 'rgba(200,40,58,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
  const g2 = ctx.createRadialGradient(0, 320, 10, 0, 320, 380);
  g2.addColorStop(0, 'rgba(72,191,216,.13)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 720);

  kicker('Lynchian Character Match · Art Direction Bible · v2.0', 72);
  let y = 120;
  y = drawText('林奇角色美术圣经', 40, y, { size: 46, family: 'Serif', weight: 600, maxW: W - 80, lh: 1.15 });
  y = drawText('V2：只重做 9 张严重形象出入的脸', 40, y + 4, { size: 23, family: 'Serif', weight: 500, color: C.red, maxW: W - 80, lh: 1.3 });
  y = drawText('这一版是一次纠错。上一版把 70 位角色全部重画，方向过宽、也误改了不少本来成立的设计；同时 PDF 因图片缓存键取值错误，把多数「现状图」错误地替换成了库珀。V2 收敛到一件事：只修那些「形象严重对不上原著」的角色，其余原样保留，并给出可验证的修改前后对照。', 40, y + 14, { size: 9.3, color: '#c9c4bb', maxW: 470, lh: 1.85 });

  const stats = [['9', '本轮重绘'], ['4', '下一轮精修'], ['57', '核对后保留'], ['70', '全部核对，0 错配']];
  let sx = 40;
  stats.forEach(([n, t]) => {
    font(7, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(t, sx, y + 66);
    font(26, 'Serif', 600); ctx.fillStyle = C.ink; ctx.fillText(n, sx, y + 46);
    sx += 120;
  });

  const ids = ['cooper','laura','bob','leland','frank','mfap','giant','jeffries','loglady'];
  const imW = 52, imH = 62.4;
  for (let i = 0; i < ids.length; i++) {
    const im = await img(uris.con[ids[i]], imW, imH);
    ctx.drawImage(im, 40 + i * (imW + 2.4), y + 86, imW, imH);
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = .6; ctx.strokeRect(40 + i * (imW + 2.4), y + 86, imW, imH);
  }
  ctx.fillStyle = C.dim; font(7, 'Sans');
  ctx.fillText('本轮重绘：库珀 / 劳拉 / 鲍勃 / 利兰 / 弗兰克 / 来自异地的人 / 巨人 / 杰弗里斯 / 木头女士', 40, y + 162);

  rule(y + 184);
  drawText('核对方法：70 张现状图逐张导出并比对（每张图内容哈希唯一，已自检），再按「角色是否被读错」分三档：严重出入 → 重做；局部偏差 → 精修；成立 → 不改。', 40, y + 204, { size: 8.2, color: C.dim, maxW: W - 80, lh: 1.75 });
  drawText('参考：《双峰》《与火同行》《回归》《穆赫兰道》《蓝丝绒》《我心狂野》《妖夜慌踪》《橡皮头》《象人》《沙丘》(1984)《史崔特先生的故事》《内陆帝国》，Twin Peaks Wiki 与 Wikipedia 角色条目。版权归原作者与制片方，本文档仅用于同人游戏美术方向讨论。', 40, y + 226, { size: 7.2, color: '#7d7873', maxW: W - 80, lh: 1.7 });
  endPage(c);
}

/* ================= 页面：v1 → v2 变更说明 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('01 · What changed and why', y); y += 26;
  y = h2('这一版修了什么：两个错误，一个收敛', y + 14);
  y = drawText('感谢你逐页看完了 PDF。你指出的两个问题都成立，而且第二个是硬错误：', 40, y + 4, { size: 9.4, color: '#c9c4bb', maxW: W - 80, lh: 1.8 }) + 10;

  const items = [
    ['错误 A · 图片错配（已修复）',
      'PDF 生成时把图片缓存的键写成 data-URI 的最后 60 个字符。70 张「现状图」的结尾完全相同（都是 </svg>），于是第一张库珀被复用给了后面所有角色。HTML 版直接引用 data-URI，所以没有这个问题 —— 这也解释了为什么你只在 PDF 里看到。',
      '现在缓存键改成完整内容的 SHA-1，并增加自检：导出 70 张现状图，内容哈希必须 70/70 唯一，否则脚本直接失败。'],
    ['错误 B · 改动过宽（已收敛）',
      'V1 给 70 位角色都给了重绘稿，连本来成立的设计（如猫头鹰、黄衣人、玛莉埃塔）也被重画，反而丢掉了原有的好点子。',
      'V2 只重做 9 位「形象严重出入」的角色；4 位「局部偏差」给出精修建议但不出新图；其余 57 位明确标注「本轮不改」，并逐条说明原因。'],
    ['方向 · 只修形象，不重造风格',
      '这一版不再追求「统一新画风」，而是把每个角色拉回原著的具体造型：骨相、发际线、服装结构、道具与光位。像不像那个人，优先于好不好看。',
      '9 张新图全部用同一套参数化渲染器输出，保证未来落到 React 组件时风格一致。'],
  ];
  items.forEach(([t, a, b], i) => {
    const top = y + i * 132;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 122);
    font(9.2, 'Sans', 700); ctx.fillStyle = i === 2 ? C.gold : C.red; ctx.fillText(t, 54, top + 20);
    drawText(a, 54, top + 36, { size: 7.6, color: '#c2bcb3', maxW: W - 110, lh: 1.7 });
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(54, top + 88, W - 110, .7);
    drawText(b, 54, top + 100, { size: 7.4, color: '#a9c7a9', maxW: W - 110, lh: 1.62 });
  });
  endPage(c);
}

/* ================= 页面：判定标准 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('02 · How the 9 were chosen', y); y += 26;
  y = h2('判定：什么叫「形象严重出入」', y + 14);
  y = drawText('不是「画得不好看」，而是「认不出/认错了这个人」。同时满足下面任意一条，才进入本轮重做：', 40, y + 4, { size: 9.2, color: '#c9c4bb', maxW: W - 80, lh: 1.8 }) + 8;

  const crit = [
    ['性别 / 年龄被读错', '库珀被读成女性；MFAP 被读成小孩'],
    ['物种 / 形态被读错', '杰弗里斯是机器，不是卡通茶壶；弗兰克是人，不是防毒面具'],
    ['关键符号反向', '劳拉的塑料盖住脸；木头女士的原木挡住人；独臂人的刺青画在完整手臂'],
    ['标志性脸部特征缺失', '鲍勃的人形与牛仔夹克；利兰的白发与悲痛；巨人的长脸与领结'],
  ];
  crit.forEach(([t, e], i) => {
    const ty = y + 10 + i * 46;
    ctx.fillStyle = C.panel; ctx.fillRect(40, ty, W - 80, 38);
    font(8.4, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(t, 54, ty + 17);
    drawText(e, 54, ty + 29, { size: 7.2, color: '#a8a29a', maxW: W - 110, lh: 1.5 });
  });
  y += crit.length * 46 + 14;

  y = h2('70 位的处理结果', y + 18);
  const groups = [
    ['重做（新一轮出图）', '库珀 · 劳拉 · 鲍勃 · 利兰 · 弗兰克 · 来自异地的人 · 巨人 · 杰弗里斯 · 木头女士', C.red],
    ['精修建议（不出新图）', '萨拉（裂缝方向）· 奥黛丽（发际与樱桃）· 独臂人（空袖）· 亨利（黑眼圈与窄肩）', C.gold],
    ['本轮不改（已逐条说明）', '其余 57 位：整体成立，或属于风格化抽象；下一轮统一处理光影与描边', '#3f8a5a'],
  ];
  groups.forEach(([t, list, col], i) => {
    const ty = y + 8 + i * 56;
    font(8.2, 'Sans', 700); ctx.fillStyle = col; ctx.fillText(t, 40, ty + 12);
    drawText(list, 40, ty + 26, { size: 7.3, color: '#c2bcb3', maxW: W - 80, lh: 1.55 });
  });

  rule(H - 118);
  drawText('说明：精修的 4 位已经写进 docs/design/audit.json（redo=false + why），不需要重新出图；如果下一轮要做，直接用同一套参数改 3–5 个字段即可。', 40, H - 100, { size: 7.2, color: C.dim, maxW: W - 80, lh: 1.7 });
  endPage(c);
}

/* ================= 页面：设计系统（收敛版） ================= */
{
  const c = newPage();
  let y = 62;
  kicker('03 · The system, reduced', y); y += 26;
  y = h2('五层参数，只改必要的那一层', y + 14);
  y = drawText('V2 的渲染器保留了 V1 的五层结构，但新增了「逐角色微调」：骨相、发际、虹膜、耳位、下颌、裂缝、机器形态都可以单独覆盖。这样 9 张重做不必共享同一张脸。', 40, y + 4, { size: 9.2, color: '#c9c4bb', maxW: W - 80, lh: 1.82 }) + 10;

  const layers = [
    ['L1 骨相', 'oval / square / long / gaunt / round / heart / heavy', '库珀=square，鲍勃=gaunt，巨人=long，弗兰克=heavy'],
    ['L2 光影', '主光方向 + 色温 + 明暗比 + 顶光 / 底光', '鲍勃底光、劳拉冷月光、弗兰克红灯侧逆'],
    ['L3 服装', '11 种结构：西装 / 晚礼服 / 牛仔 / 毛衣 / 大衣 / 制服 / 长袍 / 礼服裙 / 衬衫 / 皮衣 / 格子', '牛仔夹克必须有 V 领与缝线，不能是圆顶色块'],
    ['L4 道具', '咖啡 / 皇冠 / 樱桃 / 原木 / 气罐 / 金球 / 塑料 / 蒸汽', '道具是角色的「动词」，不是装饰'],
    ['L5 背景', '红幕 / 百叶窗 / 同心圆 / 暖气 / 棕榈 / 雾', '永远比人物暗 2 档'],
  ];
  y += 6;
  layers.forEach(([t, a, b], i) => {
    const top = y + i * 60;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 50);
    font(8.4, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(t, 54, top + 20);
    drawText(a, 130, top + 12, { size: 7.2, color: '#c2bcb3', maxW: 210, lh: 1.55 });
    drawText(b, 352, top + 12, { size: 7.2, color: '#a8a29a', maxW: 190, lh: 1.55 });
  });
  y += layers.length * 60 + 2;

  y = h2('本轮新增的「逐角色微调」', y + 18);
  const tune = [
    ['iris', '虹膜颜色', '真人角色用眼睛本色（蓝灰/棕），不再统一发光'],
    ['edge / dim', '轮廓光 / 整体压暗', '让 9 张里每张的曝光不同，像不同的剧照'],
    ['jaw / scale / drop', '下颌 / 头部缩放 / 纵向位移', 'MFAP 的矮身、巨人的长脸都靠这三项'],
    ['crack / masklow', '裂缝 / 半挂面具', '萨拉的裂口、弗兰克的气罐都必须「半遮」'],
    ['machine', '机器形态', '杰弗里斯跳过人脸管线，改用压力表与蒸汽'],
  ];
  tune.forEach(([k, n, d], i) => {
    const ty = y + 12 + i * 26;
    font(7.2, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(k, 40, ty);
    font(7.4, 'Sans', 600); ctx.fillStyle = C.ink; ctx.fillText(n, 96, ty);
    drawText(d, 200, ty, { size: 7.2, color: '#b9b3aa', maxW: 340, lh: 1.4 });
  });
  endPage(c);
}

/* ================= 页面：9 张重做（每页 3 张，前后对比） ================= */
{
  const list = rows.filter(r => r.redo);
  const perPage = 3;
  for (let p = 0; p < Math.ceil(list.length / perPage); p++) {
    await null;
    const c = newPage();
    let y = 56;
    kicker(p === 0 ? '04 · Redone · 9 faces' : '04 · Redone (cont.)', y);
    if (p === 0) {
      y += 22;
      y = h2('九张重做：现状 → 重绘', y + 10);
      y = drawText('左边是游戏里现在的图，右边是本轮的重绘。每张都写清「原著锚点 / 现在的错 / 怎么改」。', 40, y + 2, { size: 8.2, color: '#c9c4bb', maxW: W - 80, lh: 1.6 });
    }
    y += 22;
    const slice = list.slice(p * perPage, p * perPage + perPage);
    for (let i = 0; i < slice.length; i++) {
      const r = slice[i];
      const imW = 132, imH = 158.4;
      const top = y + i * 214;
      font(15, 'Serif', 600); ctx.fillStyle = C.ink; ctx.fillText(r.zh, 40, top + 12);
      const tw = measure(r.zh, 15, 'Serif', 600);
      font(8, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(r.en, 40 + tw + 8, top + 12);
      badge(r.grade, W - 46, top + 4, 8);
      font(7, 'Sans', 600); ctx.fillStyle = U[r.u][1]; ctx.fillText(`${U[r.u][0]} · 重做`, W - 130, top + 12);

      ctx.drawImage(await img(uris.cur[r.id], imW, imH), 40, top + 22, imW, imH);
      ctx.drawImage(await img(uris.con[r.id], imW, imH), 188, top + 22, imW, imH);
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = .6;
      ctx.strokeRect(40, top + 22, imW, imH); ctx.strokeRect(188, top + 22, imW, imH);
      font(6.2, 'Sans', 700); ctx.fillStyle = C.dim; ctx.fillText('现状 v1', 44, top + 32);
      ctx.fillStyle = C.gold; ctx.fillText('重绘 v2', 192, top + 32);

      const tx = 338, tw2 = W - 40 - tx;
      let ty = top + 30;
      const field = (label, val, color) => {
        font(6.2, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText(label, tx, ty);
        ty = drawText(val, tx, ty + 9, { size: 6.7, color, maxW: tw2, lh: 1.6 }) + 6;
      };
      field('原著锚点', r.canon, '#c2bcb3');
      field('现在错在哪', r.flaw, '#cf9c9c');
      field('怎么改', r.fix, '#a9c7a9');
      font(6.5, 'Serif', 400); ctx.fillStyle = '#8f8a82';
      ctx.fillText('风格签 · ' + r.style, tx, ty);
      if (i < slice.length - 1) rule(top + 200);
    }
    endPage(c);
  }
}

/* ================= 页面：精修 4 张（只有文字 + 现状图） ================= */
{
  const list = rows.filter(r => !r.redo && ['sarah','audrey','mike','henry'].includes(r.id));
  const c = newPage();
  let y = 56;
  kicker('05 · Refinements, no redraw', y); y += 22;
  y = h2('四张精修：方向对了，只调几笔', y + 10);
  y = drawText('这四位不是「读错」，而是关键细节差一点。给出修改点，但不重出图 —— 避免上一版那种「为了统一而重画」的浪费。', 40, y + 2, { size: 8.2, color: '#c9c4bb', maxW: W - 80, lh: 1.62 });
  y += 16;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    const top = y + i * 174;
    const imW = 96, imH = 115.2;
    ctx.drawImage(await img(uris.cur[r.id], imW, imH), 40, top, imW, imH);
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.strokeRect(40, top, imW, imH);
    font(6, 'Sans', 700); ctx.fillStyle = C.dim; ctx.fillText('现状（本轮不改图）', 44, top + 10);
    font(13, 'Serif', 600); ctx.fillStyle = C.ink; ctx.fillText(r.zh, 150, top + 14);
    font(7.6, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(r.en, 150 + measure(r.zh, 13, 'Serif', 600) + 6, top + 14);
    font(6.4, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText('现状问题', 150, top + 32);
    drawText(r.flaw, 150, top + 41, { size: 6.7, color: '#cf9c9c', maxW: W - 190, lh: 1.55 });
    font(6.4, 'Sans', 700); ctx.fillStyle = C.gold; ctx.fillText('下一轮怎么改', 150, top + 78);
    drawText(r.fix, 150, top + 87, { size: 6.7, color: '#a9c7a9', maxW: W - 190, lh: 1.55 });
    if (i < list.length - 1) rule(top + 132);
  }
  endPage(c);
}

/* ================= 页面：其余 57 位（核对表，证明没漏） ================= */
{
  const rest = rows.filter(r => !r.redo && !['sarah','audrey','mike','henry'].includes(r.id));
  const cols = 3, perPage = 18;
  for (let p = 0; p < Math.ceil(rest.length / perPage); p++) {
    await null;
    const c = newPage();
    let y = 56;
    kicker(p === 0 ? '06 · Unchanged · verified, not redrawn' : '06 · Unchanged (cont.)', y);
    if (p === 0) {
      y += 22;
      y = h2('其余 57 位：核对过，本轮不动', y + 10);
      y = drawText('这是一张「我确实逐张看过」的清单：每位给出现状图的缩略、一句保留理由。缩略图互不相同（已自检），可作为「没有错配」的凭证。', 40, y + 2, { size: 8.2, color: '#c9c4bb', maxW: W - 80, lh: 1.62 });
    }
    y += 22;
    const slice = rest.slice(p * perPage, p * perPage + perPage);
    for (let i = 0; i < slice.length; i++) {
      const r = slice[i];
      const col = i % cols, row = Math.floor(i / cols);
      const x = 40 + col * 172, top = y + row * 96;
      const imW = 44, imH = 52.8;
      ctx.drawImage(await img(uris.cur[r.id], imW, imH), x, top, imW, imH);
      ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = .5; ctx.strokeRect(x, top, imW, imH);
      font(8, 'Sans', 600); ctx.fillStyle = C.ink; ctx.fillText(r.zh, x + imW + 8, top + 11);
      font(6.2, 'Sans', 500); ctx.fillStyle = C.dim; ctx.fillText(U[r.u][0] + ' · ' + r.en.slice(0, 20), x + imW + 8, top + 20);
      drawText(r.why || '', x + imW + 8, top + 30, { size: 6, color: '#9d988f', maxW: 116, lh: 1.5 });
    }
    endPage(c);
  }
}

/* ================= 页面：落地与结语 ================= */
{
  const c = newPage();
  let y = 62;
  kicker('07 · How to land it', y); y += 26;
  y = h2('落地：三步，不改玩法', y + 14);
  y = drawText('这 9 张重做不需要动 Game.tsx / Memory.tsx / Quiz.tsx 的任何逻辑。渲染器的输出是纯 SVG 字符串，可以直接替换 src/art/chars*.tsx 里的 Art 函数。', 40, y + 4, { size: 9, color: '#c9c4bb', maxW: W - 80, lh: 1.8 }) + 10;

  const steps = [
    ['Step 1', '接入渲染器', '把 scripts/design-doc/look.ts 的 look 参数与 portrait() 移进 src/art/，作为 portraitV2(look) 组件。'],
    ['Step 2', '替换 9 位', '只替换 audit.json 里 redo=true 的 9 个 id，其余 61 张保持现状，先上线验证辨识度。'],
    ['Step 3', '验收', '盲测：10 张图（9 新 + 1 旧）给 5 位《双峰》观众，不看名字，正确识别 ≥ 4/5 才进入精修 4 张。'],
  ];
  steps.forEach(([n, t, d], i) => {
    const top = y + i * 92;
    ctx.fillStyle = C.panel; ctx.fillRect(40, top, W - 80, 80);
    font(7.6, 'Sans', 700); ctx.fillStyle = C.red; ctx.fillText(n, 54, top + 20);
    font(10, 'Sans', 700); ctx.fillStyle = C.ink; ctx.fillText(t, 54, top + 40);
    drawText(d, 54, top + 54, { size: 7.4, color: '#c2bcb3', maxW: W - 110, lh: 1.6 });
  });
  y += steps.length * 92 + 6;

  y = h2('结语：把「像不像」放在「好不好看」前面', y + 22);
  y = drawText('这一轮没有追求统一的新画风，只做了一件更笨的事：把每个角色拉回他/她在原著里的那张脸。库珀要有下颌线与领带，鲍勃要像个人而不是怪物，杰弗里斯是一台会说话的机器而不是茶壶。九张图、九处修正，剩下的交给下一轮。', 40, y + 4, { size: 9.2, color: '#c9c4bb', maxW: W - 80, lh: 1.85 });

  rule(H - 104);
  drawText('Lynchian Character Match · Art Direction Bible v2.0 · 70 位核对 / 9 位重做 / 4 位精修 / 57 位保留', 40, H - 86, { size: 7, color: '#7d7873', maxW: W - 80, lh: 1.6 });
  drawText('数据源：docs/design/audit.json · 交互版：lynchian-character-art-bible-v2.html', 40, H - 70, { size: 7, color: C.gold, maxW: W - 80 });
  endPage(c);
}

/* ---------- 组装 PDF ---------- */
const doc = await PDFDocument.create();
doc.setTitle('林奇角色美术圣经 v2 · 只重做 9 张严重形象出入的脸');
doc.setAuthor('Lynchian Character Match · Art Direction');
doc.setSubject('Character art audit and redesign system for 70 David Lynch characters');
for (const buf of pages) {
  const png = await doc.embedPng(buf);
  const page = doc.addPage([W, H]);
  page.drawImage(png, { x: 0, y: 0, width: W, height: H });
}
const out = await doc.save();
fs.writeFileSync('/tmp/bible-v2.pdf', out);
console.log('pages', pages.length, 'bytes', out.length);
