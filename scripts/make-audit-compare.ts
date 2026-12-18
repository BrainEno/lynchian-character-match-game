/**
 * 生成角色图标「修改前 / 修改后」对比图（PNG，供 Google Drive 审核文档使用）。
 * 用法：npx vite-node scripts/make-audit-compare.ts
 * 输出：docs/audit-images/{编号}_{id}.png（左=修改前红条，右=修改后金条）
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Resvg } from '@resvg/resvg-js';
import { CHARACTERS } from '../src/data/characters';
import { Scene, type SceneKind } from '../src/art/scenes';
import { oldArt } from '../src/art/auditOld';
import { tp1 } from '../src/art/charsTP1';
import { tp2 } from '../src/art/charsTP2';
import { mid } from '../src/art/charsMid';
import { late1 } from '../src/art/charsLate1';
import { late2 } from '../src/art/charsLate2';
import type { Art } from '../src/art/kit';

const ART: Record<string, Art> = { ...tp1, ...tp2, ...mid, ...late1, ...late2 };

const ITEMS: [string, string][] = [
  ['A1', 'experiment'],
  ['A2', 'woodsman'],
  ['A3', 'mike'],
  ['B1', 'sarah'],
  ['B2', 'audrey'],
  ['B3', 'feyd'],
  ['B4', 'ben'],
  ['B5', 'diane'],
  ['C1', 'giant'],
  ['C2', 'nikki'],
  ['C3', 'merrick'],
  ['D1', 'witch'],
];

const DEFS = `<defs>
<radialGradient id="g-vig" cx="50%" cy="46%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.62"/></radialGradient>
<linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient>
</defs>`;

function panel(scene: SceneKind, draw: Art): string {
  const content: ReactNode = h(
    'g',
    null,
    h(Scene, { k: scene }),
    draw(),
    h('rect', { width: 100, height: 120, fill: 'url(#g-floor)' }),
    h('rect', { width: 100, height: 120, fill: 'url(#g-vig)' }),
  );
  return renderToStaticMarkup(content);
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'docs', 'audit-images');
mkdirSync(outDir, { recursive: true });

for (const [no, id] of ITEMS) {
  const c = CHARACTERS.find((x) => x.id === id);
  const oldDraw = oldArt[id];
  const newDraw = ART[id];
  if (!c || !oldDraw || !newDraw) throw new Error(`缺少素材：${no} ${id}`);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
${DEFS}
<rect width="240" height="120" fill="#0d0a12"/>
<g transform="translate(0,0)">${panel(c.scene, oldDraw)}</g>
<g transform="translate(140,0)">${panel(c.scene, newDraw)}</g>
<rect x="0" y="0" width="100" height="4" fill="#b03a3a"/>
<rect x="140" y="0" width="100" height="4" fill="#e0b050"/>
<rect x="118" y="0" width="4" height="120" fill="#241f2c"/>
</svg>`;

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 960 }, font: { loadSystemFonts: false } });
  const png = resvg.render().asPng();
  const file = join(outDir, `${no}_${id}.png`);
  writeFileSync(file, png);
  console.log(`${no} ${id} → ${file} (${png.length} bytes)`);
}
console.log('done:', ITEMS.length);
