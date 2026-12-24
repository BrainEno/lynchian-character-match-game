import { useCallback, useState } from 'react';
import { t, type Lang } from './i18n';

interface MetricRow {
  key: string;
  views: number;
}

interface Summary {
  range: { from: string; to: string; days: number };
  totals: {
    pageviews: number;
    uniques: number;
    today: number;
    todayUniques: number;
    dailyAvg: number;
    retentionDays: number;
  };
  daily: { date: string; views: number; uniques: number; capped?: boolean }[];
  paths: MetricRow[];
  referrers: MetricRow[];
  utmSources: MetricRow[];
  locales: MetricRow[];
  countries: MetricRow[];
}

export function AdminAnalytics({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const s = t(lang);
  const [token, setToken] = useState('');
  const [savedToken, setSavedToken] = useState<string | null>(null);
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (tok: string, rangeDays: number) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/analytics/admin/summary?days=${rangeDays}`, {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (res.status === 401) {
          setError('ADMIN_TOKEN 无效 / Unauthorized');
          setSavedToken(null);
          setData(null);
          return;
        }
        if (res.status === 503 || res.status === 404) {
          setError(s.adminUnavail);
          setData(null);
          return;
        }
        if (!res.ok) {
          setError(`HTTP ${res.status}`);
          return;
        }
        const json = (await res.json()) as Summary;
        setSavedToken(tok);
        setData(json);
      } catch {
        setError(s.adminUnavail);
      } finally {
        setLoading(false);
      }
    },
    [s.adminUnavail],
  );

  const exportCsv = async () => {
    if (!savedToken) return;
    const res = await fetch(`/api/analytics/admin/export?days=${days}`, {
      headers: { Authorization: `Bearer ${savedToken}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `red-room-analytics-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearData = async () => {
    if (!savedToken || !confirm(s.adminClearConfirm)) return;
    const res = await fetch('/api/analytics/admin/data', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${savedToken}` },
    });
    if (res.ok) void load(savedToken, days);
  };

  return (
    <div className="screen admin-screen">
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          {s.back}
        </button>
        <h2>{s.adminTitle}</h2>
        <div style={{ flex: 1 }} />
        {savedToken && (
          <button
            className="btn sm"
            onClick={() => {
              setSavedToken(null);
              setData(null);
              setToken('');
            }}
          >
            {s.adminSignOut}
          </button>
        )}
      </div>

      <div className="scroll admin-body">
        {!savedToken && (
          <form
            className="panel admin-login"
            onSubmit={(e) => {
              e.preventDefault();
              if (token.trim()) void load(token.trim(), days);
            }}
          >
            <div className="eyebrow">NETLIFY BLOBS · FIRST-PARTY</div>
            <h3>{s.adminTitle}</h3>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={s.adminTokenPlaceholder}
              autoFocus
            />
            <div className="row">
              <button className="btn primary" type="submit" disabled={loading || !token.trim()}>
                {loading ? '…' : s.adminSignIn}
              </button>
            </div>
            {error && <p className="admin-err">{error}</p>}
          </form>
        )}

        {savedToken && data && (
          <div className="admin-dashboard">
            <div className="admin-controls">
              <div className="admin-range">
                {([7, 30, 90] as const).map((d) => (
                  <button
                    key={d}
                    className={'btn sm' + (days === d ? ' on' : '')}
                    onClick={() => {
                      setDays(d);
                      void load(savedToken, d);
                    }}
                  >
                    {d}d
                  </button>
                ))}
              </div>
              <div className="admin-actions">
                <button className="btn sm" onClick={() => void load(savedToken, days)}>
                  {s.retry}
                </button>
                <button className="btn sm" onClick={() => void exportCsv()}>
                  {s.adminExportCsv}
                </button>
                <button className="btn sm" onClick={() => void clearData()}>
                  {s.adminClearData}
                </button>
              </div>
            </div>

            <div className="admin-kpis">
              <div className="admin-kpi">
                <span>{s.adminTotalViews}</span>
                <b>{data.totals.pageviews}</b>
              </div>
              <div className="admin-kpi">
                <span>{s.adminUniques}</span>
                <b>{data.totals.uniques}</b>
              </div>
              <div className="admin-kpi">
                <span>{s.adminToday}</span>
                <b>
                  {data.totals.today} <small>({data.totals.todayUniques})</small>
                </b>
              </div>
              <div className="admin-kpi">
                <span>{s.adminDailyAvg}</span>
                <b>{data.totals.dailyAvg}</b>
              </div>
              <div className="admin-kpi">
                <span>{s.adminRetention}</span>
                <b>{data.totals.retentionDays}d</b>
              </div>
            </div>

            <div className="admin-grid">
              <MetricTable title={s.adminReferrers} rows={data.referrers} viewsLabel={s.adminViews} />
              <MetricTable title={s.adminUtm} rows={data.utmSources} viewsLabel={s.adminViews} />
              <MetricTable title={s.adminCountries} rows={data.countries} viewsLabel={s.adminViews} />
              <MetricTable title={s.adminLocales} rows={data.locales} viewsLabel={s.adminViews} />
              <MetricTable title={s.adminPaths} rows={data.paths} viewsLabel={s.adminViews} />
            </div>

            <div className="panel admin-table-card">
              <h4>{s.adminDailyTable}</h4>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{s.adminDate}</th>
                    <th>{s.adminViews}</th>
                    <th>{s.adminUniques}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.daily.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="admin-empty">—</td>
                    </tr>
                  ) : (
                    data.daily.map((row) => (
                      <tr key={row.date}>
                        <td>{row.date}</td>
                        <td>{row.views}</td>
                        <td>
                          {row.uniques}
                          {row.capped ? '*' : ''}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricTable({ title, rows, viewsLabel }: { title: string; rows: MetricRow[]; viewsLabel: string }) {
  return (
    <div className="panel admin-table-card">
      <h4>{title}</h4>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Key</th>
            <th>{viewsLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={2} className="admin-empty">—</td>
            </tr>
          ) : (
            rows.slice(0, 12).map((r) => (
              <tr key={r.key}>
                <td>{r.key}</td>
                <td>{r.views}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
