import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '../../src/art/scenes';
import { CHARACTERS } from '../../src/data/characters';
import { tp1 } from '../../src/art/charsTP1';
import { tp2 } from '../../src/art/charsTP2';
import { mid } from '../../src/art/charsMid';
import { late1 } from '../../src/art/charsLate1';
import { late2 } from '../../src/art/charsLate2';

export const ART: Record<string, () => any> = { ...tp1, ...tp2, ...mid, ...late1, ...late2 };

const DEFS =
  '<defs><radialGradient id="g-vig" cx="50%" cy="46%" r="75%">' +
  '<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.62"/></radialGradient>' +
  '<linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/>' +
  '<stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient></defs>';

/** 把某个角色的现有立绘渲染成独立、自包含的 SVG 字符串（100x120 坐标系） */
export function portraitSvg(id: string): string {
  const c = CHARACTERS.find((x) => x.id === id);
  if (!c) return '';
  const body = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120">
      <Scene k={c.scene} />
      {ART[id] ? ART[id]() : null}
      <rect width="100" height="120" fill="url(#g-floor)" />
      <rect width="100" height="120" fill="url(#g-vig)" />
    </svg>,
  ).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="300" height="360">${DEFS}${body}</svg>`;
}

export const dataUri = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
