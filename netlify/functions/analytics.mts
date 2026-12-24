/**
 * First-party traffic & source analytics endpoint for Netlify deployments.
 * Architecture inspired by sureshot-archive:
 * - Aggregates stored in Netlify Blobs (no external DB, no raw visitor event log).
 * - Only coarse country code crosses from context.geo.country.code.
 * - Client IP + User-Agent are hashed once with a rotating 90-day seasonal salt and dropped.
 * - Admin endpoints require Authorization: Bearer <ADMIN_TOKEN>.
 */
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'red-room-analytics';
const RETENTION_DAYS = 90;
const MAX_DAILY_VISITORS = 1500;
const MAX_KEYS_PER_DIM = 120;

interface NetlifyContext {
  ip?: string;
  deploy?: { context?: string };
  geo?: { country?: { code?: string } };
}

interface DayBucket {
  views: number;
  visitors: string[];
  paths: Record<string, number>;
  referrers: Record<string, number>;
  utmSources: Record<string, number>;
  locales: Record<string, number>;
  countries: Record<string, number>;
  hours: Record<string, number>;
}

interface AnalyticsDoc {
  v: 1;
  salt: string;
  season: string;
  days: Record<string, DayBucket>;
}

function utcDay(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function seasonKey(date = new Date()): string {
  const q = Math.floor(date.getUTCMonth() / 3) + 1;
  return `${date.getUTCFullYear()}-Q${q}`;
}

function emptyDoc(season: string): AnalyticsDoc {
  return {
    v: 1,
    salt: crypto.randomBytes(24).toString('base64url'),
    season,
    days: {},
  };
}

function emptyDay(): DayBucket {
  return {
    views: 0,
    visitors: [],
    paths: {},
    referrers: {},
    utmSources: {},
    locales: {},
    countries: {},
    hours: {},
  };
}

function bump(map: Record<string, number>, rawKey: string, cap = MAX_KEYS_PER_DIM): void {
  const key = rawKey.trim().slice(0, 80) || '(other)';
  if (key in map || Object.keys(map).length < cap) {
    map[key] = (map[key] ?? 0) + 1;
  } else {
    map['(other)'] = (map['(other)'] ?? 0) + 1;
  }
}

function pruneDays(doc: AnalyticsDoc): void {
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - RETENTION_DAYS);
  const minDay = utcDay(cutoff);
  for (const d of Object.keys(doc.days)) {
    if (d < minDay) delete doc.days[d];
  }
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function isAdmin(req: Request): boolean {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return false;
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const given = auth.slice(7).trim();
  return given.length > 0 && safeEqual(given, expected);
}

function isSameOrigin(req: Request): boolean {
  const sec = req.headers.get('sec-fetch-site');
  if (sec && sec !== 'same-origin' && sec !== 'none') return false;
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

function csvCell(v: string | number): string {
  const s = String(v);
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${guarded.replaceAll('"', '""')}"`;
}

function aggregateMap(days: DayBucket[], field: 'paths' | 'referrers' | 'utmSources' | 'locales' | 'countries') {
  const out: Record<string, number> = {};
  for (const d of days) {
    for (const [k, v] of Object.entries(d[field] || {})) {
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return Object.entries(out)
    .map(([key, views]) => ({ key, views }))
    .sort((a, b) => b.views - a.views);
}

export default async (req: Request, context: NetlifyContext) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '');
  const headers = { 'Cache-Control': 'no-store' };

  const deployCtx = (context.deploy?.context || 'production').replace(/[^a-z0-9_-]/gi, '');
  const blobKey = `pageviews-${deployCtx}.json`;

  let store;
  try {
    store = getStore({ name: STORE_NAME, consistency: 'strong' });
  } catch {
    return Response.json({ error: 'Analytics storage unavailable.' }, { status: 503, headers });
  }

  // ── Public collect ──
  if (path === '/api/analytics/collect' && req.method === 'POST') {
    if (req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1') {
      return new Response(null, { status: 204, headers });
    }
    if (!isSameOrigin(req)) {
      return Response.json({ error: 'Cross-origin rejected' }, { status: 403, headers });
    }
    const raw = await req.text();
    if (raw.length > 2048) {
      return Response.json({ error: 'Payload too large' }, { status: 413, headers });
    }
    let payload: { path?: unknown; referrer?: unknown; locale?: unknown; utmSource?: unknown };
    try {
      payload = JSON.parse(raw);
    } catch {
      return Response.json({ error: 'Invalid JSON' }, { status: 400, headers });
    }

    const pagePath = typeof payload.path === 'string' ? payload.path.split('?')[0].slice(0, 64) : '/';
    const referrer = typeof payload.referrer === 'string' ? payload.referrer.toLowerCase().slice(0, 80) : '(direct)';
    const locale = payload.locale === 'en' ? 'en' : 'zh';
    const utmSource = typeof payload.utmSource === 'string' ? payload.utmSource.toLowerCase().slice(0, 64) : '';
    const country = (context.geo?.country?.code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || '(unknown)';

    const now = new Date();
    const today = utcDay(now);
    const season = seasonKey(now);
    const hour = String(now.getUTCHours());
    const ip = context.ip || req.headers.get('x-nf-client-connection-ip') || '';
    const ua = req.headers.get('user-agent') || '';

    for (let attempt = 0; attempt < 3; attempt++) {
      const entry = await store.getWithMetadata(blobKey, { type: 'json' });
      const doc: AnalyticsDoc =
        entry?.data && typeof entry.data === 'object' ? (entry.data as AnalyticsDoc) : emptyDoc(season);
      if (doc.season !== season) {
        doc.season = season;
        doc.salt = crypto.randomBytes(24).toString('base64url');
      }
      if (!doc.days) doc.days = {};
      const day = doc.days[today] ?? emptyDay();
      day.views += 1;
      bump(day.paths, pagePath);
      bump(day.referrers, referrer || '(direct)');
      if (utmSource) bump(day.utmSources, utmSource);
      bump(day.locales, locale, 10);
      bump(day.countries, country, 240);
      bump(day.hours, hour, 24);

      if ((ip || ua) && day.visitors.length < MAX_DAILY_VISITORS) {
        const hash = crypto
          .createHmac('sha256', doc.salt)
          .update(`${today}|${ip}|${ua}`)
          .digest('base64url')
          .slice(0, 22);
        if (!day.visitors.includes(hash)) day.visitors.push(hash);
      }

      doc.days[today] = day;
      pruneDays(doc);

      const ok = await store.setJSON(blobKey, doc, entry?.etag ? { onlyIfMatch: entry.etag } : undefined);
      if (ok.modified) break;
    }

    return new Response(null, { status: 204, headers });
  }

  // ── Admin routes ──
  if (path.startsWith('/api/analytics/admin/')) {
    if (!isAdmin(req)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
    }
    const existing = ((await store.get(blobKey, { type: 'json' })) as AnalyticsDoc | null) ?? emptyDoc(seasonKey());

    if (path === '/api/analytics/admin/data' && req.method === 'DELETE') {
      existing.days = {};
      await store.setJSON(blobKey, existing);
      return Response.json({ ok: true }, { headers });
    }

    const reqDays = Math.min(RETENTION_DAYS, Math.max(1, Number(url.searchParams.get('days')) || 30));
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - (reqDays - 1));
    const fromDay = utcDay(cutoff);
    const today = utcDay();

    const matchedEntries = Object.entries(existing.days || {})
      .filter(([d]) => d >= fromDay && d <= today)
      .sort(([a], [b]) => a.localeCompare(b));
    const matchedDays = matchedEntries.map(([, b]) => b);

    if (path === '/api/analytics/admin/summary' && req.method === 'GET') {
      const totalViews = matchedDays.reduce((s, d) => s + (d.views || 0), 0);
      const uniqueSet = new Set<string>();
      for (const d of matchedDays) for (const v of d.visitors || []) uniqueSet.add(v);
      const todayBucket = existing.days?.[today];
      const daily = matchedEntries.map(([date, b]) => ({
        date,
        views: b.views || 0,
        uniques: (b.visitors || []).length,
        capped: (b.visitors || []).length >= MAX_DAILY_VISITORS,
      }));
      return Response.json(
        {
          range: { from: fromDay, to: today, days: reqDays },
          totals: {
            pageviews: totalViews,
            uniques: uniqueSet.size,
            today: todayBucket?.views ?? 0,
            todayUniques: (todayBucket?.visitors || []).length,
            dailyAvg: reqDays > 0 ? Math.round((totalViews / reqDays) * 10) / 10 : 0,
            retentionDays: RETENTION_DAYS,
          },
          daily,
          paths: aggregateMap(matchedDays, 'paths'),
          referrers: aggregateMap(matchedDays, 'referrers'),
          utmSources: aggregateMap(matchedDays, 'utmSources'),
          locales: aggregateMap(matchedDays, 'locales'),
          countries: aggregateMap(matchedDays, 'countries'),
        },
        { headers },
      );
    }

    if (path === '/api/analytics/admin/export' && req.method === 'GET') {
      const lines = ['date,metric,key,pageviews,uniques'];
      for (const [date, b] of matchedEntries) {
        lines.push([date, 'total', '', b.views || 0, (b.visitors || []).length].map(csvCell).join(','));
        for (const [k, v] of Object.entries(b.paths || {})) {
          lines.push([date, 'path', k, v, ''].map(csvCell).join(','));
        }
        for (const [k, v] of Object.entries(b.referrers || {})) {
          lines.push([date, 'referrer', k, v, ''].map(csvCell).join(','));
        }
        for (const [k, v] of Object.entries(b.utmSources || {})) {
          lines.push([date, 'utm_source', k, v, ''].map(csvCell).join(','));
        }
        for (const [k, v] of Object.entries(b.countries || {})) {
          lines.push([date, 'country', k, v, ''].map(csvCell).join(','));
        }
        for (const [k, v] of Object.entries(b.locales || {})) {
          lines.push([date, 'locale', k, v, ''].map(csvCell).join(','));
        }
      }
      return new Response(`\uFEFF${lines.join('\n')}`, {
        headers: {
          ...headers,
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="red-room-analytics-${fromDay}-to-${today}.csv"`,
        },
      });
    }
  }

  return Response.json({ error: 'Not found' }, { status: 404, headers });
};

export const config = {
  path: ['/api/analytics', '/api/analytics/*'],
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
