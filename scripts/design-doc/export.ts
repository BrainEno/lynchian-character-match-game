import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { portraitSvg, dataUri } from './render';
import { portrait, type Look } from './look';

const rows = JSON.parse(readFileSync('/tmp/audit.json', 'utf8')) as any[];
const cur: Record<string, string> = {};
const con: Record<string, string> = {};
const hash: Record<string, string> = {};

for (const r of rows) {
  const svg = portraitSvg(r.id).replace('width="300" height="360"', 'width="150" height="180"');
  cur[r.id] = dataUri(svg);
  hash['cur:' + r.id] = createHash('sha1').update(cur[r.id]).digest('hex').slice(0, 12);
  con[r.id] = dataUri(portrait(r.look as Look));
  hash['con:' + r.id] = createHash('sha1').update(con[r.id]).digest('hex').slice(0, 12);
}
// 自检：所有现状图必须互不相同；所有概念图也必须互不相同
const curVals = Object.values(cur);
const conVals = Object.values(con);
const dupCur = curVals.length - new Set(curVals).size;
const dupCon = conVals.length - new Set(conVals).size;
writeFileSync('/tmp/uris.json', JSON.stringify({ cur, con, hash, dupCur, dupCon }));
console.log('cur unique:', new Set(curVals).size, '/', curVals.length, '| con unique:', new Set(conVals).size, '/', conVals.length);
