import { writeFileSync, readFileSync } from 'node:fs';
import { portraitSvg, dataUri } from './render';
import { portrait, type Look } from './look';

const rows = JSON.parse(readFileSync('/tmp/audit.json', 'utf8')) as any[];
const cur: Record<string, string> = {};
const con: Record<string, string> = {};
for (const r of rows) {
  cur[r.id] = dataUri(portraitSvg(r.id).replace('width="300" height="360"', 'width="150" height="180"'));
  con[r.id] = dataUri(portrait(r.look as Look));
}
writeFileSync('/tmp/uris.json', JSON.stringify({ cur, con }));
console.log('ok', Object.keys(cur).length, Object.keys(con).length);
