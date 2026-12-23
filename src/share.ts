/**
 * 战绩分享卡：把一局的结果画成一张 PNG。
 *
 * 为什么用 Canvas 而不是 DOM 截图：
 * 项目没有引入 html2canvas 之类的依赖，而整页截图在 iOS Safari 上既慢又容易糊；
 * 这里所有内容都是我们自己画的（渐变、帷幕、星、印章、文字），
 * 因此 100% 离线可用，导出分辨率也稳定（1080×1350，适合发朋友圈 / X / IG）。
 */

import { CHARACTERS } from './data/characters';

export type ShareKind = 'link' | 'dossier' | 'quiz' | 'memory';

export interface ShareInfo {
  kind: ShareKind;
  /** 主标题，例如「第 12 关 · 双峰镇的清晨」 */
  title: string;
  /** 英文副标题，可为空 */
  subtitle?: string;
  /** 大号分数；没有就不画 */
  score?: number;
  /** 星级 0–3；没有就不画 */
  stars?: number;
  /** 附加说明行（2–4 行最佳） */
  lines: string[];
  /** 日期 YYYY-MM-DD */
  date: string;
  /** Optional offline challenge text token for native text sharing. */
  shareText?: string;
}

const W = 1080;
const H = 1350;

const SERIF = '"Songti SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif';
const SANS = '"PingFang SC", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif';

const KIND_LABEL: Record<ShareKind, string> = {
  link: '红房间连连看',
  dossier: '一桩命案',
  quiz: '档案指认',
  memory: '红房间翻牌',
};

const KIND_EN: Record<ShareKind, string> = {
  link: 'LINK MATCH',
  dossier: 'DOSSIER',
  quiz: 'CASE FILE',
  memory: 'MEMORY',
};

/** 简单的逐字换行（中文没有空格，必须按字符量） */
function wrap(g: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const ch of text) {
    const next = line + ch;
    if (g.measureText(next).width > maxWidth && line) {
      out.push(line);
      line = ch;
    } else {
      line = next;
    }
  }
  if (line) out.push(line);
  return out;
}

function star(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, filled: boolean) {
  g.save();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.44;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  if (filled) {
    const grad = g.createLinearGradient(cx, cy - r, cx, cy + r);
    grad.addColorStop(0, '#ffe9a8');
    grad.addColorStop(1, '#d8a53a');
    g.fillStyle = grad;
    g.fill();
  } else {
    g.strokeStyle = 'rgba(255, 233, 168, .28)';
    g.lineWidth = 3;
    g.stroke();
  }
  g.restore();
}

/** 由内容派生一个稳定的档案编号（同一张卡永远同一个号） */
function fileNumber(info: ShareInfo): string {
  const raw = `${info.kind}|${info.title}|${info.date}`;
  let h = 0;
  for (let i = 0; i < raw.length; i++) h = (h * 33 + raw.charCodeAt(i)) >>> 0;
  return `${String(h % 900 + 100)}-${String(Math.floor(h / 900) % 90000 + 10000)}`;
}

/** 印章：外圈 + 内圈 + 竖排小字，像档案上的骑缝章 */
function seal(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = 'rgba(255, 90, 90, .75)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, r - 9, 0, Math.PI * 2);
  g.stroke();
  g.rotate(-0.22);
  g.fillStyle = 'rgba(255, 140, 130, .9)';
  g.font = `700 ${Math.round(r * 0.42)}px ${SERIF}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('红房间', 0, -r * 0.16);
  g.font = `600 ${Math.round(r * 0.24)}px ${SANS}`;
  g.fillStyle = 'rgba(255, 140, 130, .75)';
  g.fillText('THE RED ROOM', 0, r * 0.34);
  g.restore();
}

/** 绘制分享卡，返回 dataURL */
export function drawShareCard(info: ShareInfo): string {
  try {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  if (!g) return '';

  // —— 底色：深红到黑，像舞台灯打在帷幕上
  const bg = g.createLinearGradient(0, 0, W * 0.4, H);
  bg.addColorStop(0, '#2a0509');
  bg.addColorStop(0.42, '#150307');
  bg.addColorStop(1, '#050203');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // —— 帷幕竖纹
  g.save();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 14; i++) {
    const x = (i / 14) * W;
    const grad = g.createLinearGradient(x, 0, x + W / 14, 0);
    grad.addColorStop(0, 'rgba(120, 8, 18, .55)');
    grad.addColorStop(0.5, 'rgba(60, 4, 10, .28)');
    grad.addColorStop(1, 'rgba(140, 12, 24, .5)');
    g.fillStyle = grad;
    g.fillRect(x, 0, W / 14 + 1, H);
  }
  g.restore();

  // —— 暗角
  const vig = g.createRadialGradient(W / 2, H * 0.34, H * 0.12, W / 2, H * 0.5, H * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.86)');
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);

  // —— 细颗粒（用少量随机点模拟胶片）
  g.save();
  g.globalAlpha = 0.05;
  g.fillStyle = '#fff';
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    g.fillRect(x, y, 1.6, 1.6);
  }
  g.restore();

  // —— 顶部：合集名 + 玩法
  const pad = 84;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.font = `600 25px ${SANS}`;
  g.fillStyle = 'rgba(226, 178, 150, .82)';
  g.fillText('A LYNCHIAN PUZZLE COLLECTION', pad, 104);

  g.font = `700 40px ${SERIF}`;
  g.fillStyle = '#ffe9d6';
  g.fillText('红房间', pad, 166);
  const zhW = g.measureText('红房间').width;
  g.font = `500 23px ${SANS}`;
  g.fillStyle = 'rgba(226, 178, 150, .68)';
  g.fillText(`THE RED ROOM · ${(KIND_EN[info.kind] ?? 'RED ROOM')}`, pad + zhW + 18, 165);

  // 右侧：玩法 + 日期（右上角单独成列，绝不与左侧标语抢宽度）
  g.textAlign = 'right';
  g.fillStyle = 'rgba(226, 178, 150, .45)';
  g.font = `500 21px ${SANS}`;
  g.fillText((KIND_LABEL[info.kind] ?? '红房间'), W - pad, 104);
  g.font = `500 24px ${SANS}`;
  g.fillStyle = 'rgba(226, 178, 150, .7)';
  g.fillText(info.date, W - pad, 150);
  g.font = `500 17px ${SANS}`;
  g.fillStyle = 'rgba(226, 178, 150, .34)';
  g.fillText(`FILE № ${fileNumber(info)}`, W - pad, 180);

  // —— 金色细线
  g.strokeStyle = 'rgba(255, 210, 120, .35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(pad, 212);
  g.lineTo(W - pad, 212);
  g.stroke();

  // —— 标题
  g.textAlign = 'left';
  g.font = `800 76px ${SERIF}`;
  g.fillStyle = '#fff3e2';
  g.shadowColor = 'rgba(255, 60, 60, .55)';
  g.shadowBlur = 30;
  const titleLines = wrap(g, info.title, W - pad * 2);
  let y = 330;
  for (const line of titleLines.slice(0, 2)) {
    g.fillText(line, pad, y);
    y += 92;
  }
  g.shadowBlur = 0;

  if (info.subtitle) {
    g.font = `italic 500 30px ${SERIF}`;
    g.fillStyle = 'rgba(232, 196, 176, .8)';
    g.fillText(info.subtitle, pad, y + 6);
    y += 56;
  }

  // —— 星级
  if (typeof info.stars === 'number') {
    const r = 32;
    const gap = 88;
    const startX = pad + r;
    const cy = y + 46;
    for (let i = 0; i < 3; i++) star(g, startX + i * gap, cy, r, i < info.stars);
    y = cy + 58;
  } else {
    y += 58;
  }

  // —— 分数
  if (typeof info.score === 'number') {
    g.font = `500 28px ${SANS}`;
    g.fillStyle = 'rgba(226, 178, 150, .7)';
    g.fillText('SCORE · 得分', pad, y + 18);
    g.font = `900 150px ${SANS}`;
    const scoreGrad = g.createLinearGradient(pad, y + 40, pad, y + 190);
    scoreGrad.addColorStop(0, '#ffe9a8');
    scoreGrad.addColorStop(1, '#c8892a');
    g.fillStyle = scoreGrad;
    g.fillText(String(info.score), pad - 4, y + 178);
    y += 210;
  }

  // —— 说明行
  g.font = `500 32px ${SANS}`;
  for (const line of (info.lines ?? []).slice(0, 4)) {
    g.fillStyle = 'rgba(240, 216, 200, .82)';
    g.fillText(line, pad, y + 46);
    y += 52;
  }

  // —— 下方装饰：一条巨大的「会拐弯的闪电」，
  //    用极低透明度压在下半屏，填补留白又不抢信息
  const zigTop = Math.max(y + 40, H * 0.56);
  const zigBottom = H - pad - 190;
  if (zigBottom - zigTop > 120) {
    g.save();
    g.globalAlpha = 0.16;
    g.strokeStyle = '#ff6a5a';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.shadowColor = 'rgba(255, 70, 60, .55)';
    g.shadowBlur = 34;
    const steps = 5;
    const span = W - pad * 2;
    const inner = H * 0.02;
    g.beginPath();
    g.moveTo(pad, zigTop);
    for (let i = 1; i <= steps; i++) {
      const x = pad + (span / steps) * i;
      const yy = i % 2 === 1 ? zigBottom : zigTop + inner * i;
      g.lineTo(x, yy);
    }
    g.stroke();
    g.restore();

    // 折线外圈再点几粒「静电」
    g.save();
    g.globalAlpha = 0.3;
    g.fillStyle = '#ffd9a8';
    for (let i = 0; i < 18; i++) {
      const x = pad + Math.random() * span;
      const yy = zigTop + Math.random() * (zigBottom - zigTop);
      const r = Math.random() * 2.2 + 0.6;
      g.beginPath();
      g.arc(x, yy, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  // —— 细分隔线：把「战报」与「落款」分开
  g.strokeStyle = 'rgba(255, 210, 120, .16)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(pad, H - pad - 118);
  g.lineTo(W - pad, H - pad - 118);
  g.stroke();

  // —— 底部：印章 + 一句话
  seal(g, W - pad - 62, H - pad - 46, 62);

  g.textAlign = 'left';
  g.font = `italic 500 28px ${SERIF}`;
  g.fillStyle = 'rgba(226, 178, 150, .62)';
  g.fillText('“The owls are not what they seem.”', pad, H - pad - 26);
  g.font = `500 22px ${SANS}`;
  g.fillStyle = 'rgba(226, 178, 150, .4)';
  g.fillText(`${CHARACTERS.length} 张面孔 · 四种玩法 · 一条会拐弯的闪电`, pad, H - pad + 22);

  return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

/** 把 dataURL 转成可分享的 File */
export function toFile(dataUrl: string, name: string): File | null {
  try {
    const [head, body] = dataUrl.split(',');
    const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/png';
    const bin = atob(body);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new File([bytes], name, { type: mime });
  } catch {
    return null;
  }
}

export function fileName(info: ShareInfo): string {
  return `red-room-${info.kind}-${info.date.replace(/-/g, '')}.png`;
}

/** 优先系统分享（iOS/Android），不行就下载 */
export async function shareOrDownload(dataUrl: string, info: ShareInfo): Promise<'shared' | 'downloaded' | 'failed'> {
  const file = toFile(dataUrl, fileName(info));
  const nav = navigator as Navigator & {
    canShare?: (d: { files?: File[] }) => boolean;
    share?: (d: { files?: File[]; title?: string; text?: string }) => Promise<void>;
  };
  if (file && nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: '红房间战绩', text: `${info.title} · ${info.score ?? ''}`.trim() });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'failed';
      /* 系统拒绝时退化到 Blob 下载 */
    }
  }
  let objectUrl: string | null = null;
  try {
    const a = document.createElement('a');
    if (file && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      objectUrl = URL.createObjectURL(file);
      a.href = objectUrl;
    } else {
      a.href = dataUrl;
    }
    a.download = fileName(info);
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl!), 4000);
    return 'downloaded';
  } catch {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    return 'failed';
  }
}
