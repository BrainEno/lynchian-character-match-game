import { useMemo, useState } from 'react';
import { CHARACTERS, UNI } from './data/characters';
import { LEVELS } from './levels';
import { calendarMonth, perfectDays, perfectStreak, type DailyKind, type DailyState } from './progress';
import { dateKey, isReplayableDailyKey, shiftMonth } from './daily';
import { ShareCard } from './ShareCard';
import type { Save } from './storage';

/**
 * 梦境日志 · JOURNAL
 *
 * 三件事：
 * 1. 月历：四种每日挑战各自的完成情况（点格子看当天做了什么）
 * 2. 记录：四种玩法的历史最好成绩
 * 3. 最近战绩：可回看、可生成分享卡
 */

const KIND_META: Record<DailyKind, { zh: string; en: string; color: string }> = {
  link: { zh: '连连看', en: 'LINK', color: '#ff5a5a' },
  quiz: { zh: '指认', en: 'QUIZ', color: '#c08aff' },
  memory: { zh: '翻牌', en: 'MEMORY', color: '#40d8e0' },
  dossier: { zh: '案卷', en: 'DOSSIER', color: '#ffd870' },
};

const WEEK = ['一', '二', '三', '四', '五', '六', '日'];
const DAILY_REPLAY_LABEL: Record<DailyKind, string> = {
  link: '连连看',
  quiz: '每日指认',
  memory: '红房间翻牌',
  dossier: '每日案卷',
};

export function Journal({ profile, onBack, onReplayDaily }: {
  profile: Save;
  onBack: () => void;
  onReplayDaily: (kind: DailyKind, key: string) => void;
}) {
  const today = dateKey();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [pick, setPick] = useState<string | null>(null);
  const [sharing, setSharing] = useState<null | { title: string; subtitle?: string; score: number; stars?: number; lines: string[]; date: string; kind: 'link' | 'dossier' | 'quiz' | 'memory' }>(null);

  const d: DailyState = profile.progress.daily;
  const cells = useMemo(() => calendarMonth(d, month, today), [d, month, today]);
  const perfect = perfectDays(d, month);
  const streak = perfectStreak(d, today);
  const doneTotal = cells.filter((c) => c.date && c.done.length > 0).length;
  const monthCap = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const picked = pick ? cells.find((c) => c.date === pick) : null;
  const seenTotal = CHARACTERS.filter((c) => (profile.seen[c.id] ?? 0) > 0).length;

  const q = profile.progress.quiz;
  const m = profile.progress.memory;
  const ds = profile.progress.dossier;

  return (
    <div className="screen journal">
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          ← 返回
        </button>
        <h2>梦境日志</h2>
        <div style={{ flex: 1 }} />
        <div className="stat">
          全清连续 <b>{streak}</b> 天
        </div>
      </div>

      <div className="scroll journal-body">
        <section className="case-card">
          <div className="journal-month">
            <button className="btn sm" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="上个月">
              ‹
            </button>
            <div>
              <div className="journal-month-num">{month.replace('-', ' / ')}</div>
              <div className="journal-month-sub">
                本月全清 {perfect} / {monthCap} 天 · 有记录 {doneTotal} 天
              </div>
            </div>
            <button
              className="btn sm"
              onClick={() => setMonth(shiftMonth(month, 1))}
              aria-label="下个月"
              disabled={month >= today.slice(0, 7)}
            >
              ›
            </button>
          </div>

          <div className="journal-week">{WEEK.map((w) => <span key={w}>{w}</span>)}</div>
          <div className="journal-grid">
            {cells.map((c, i) =>
              c.date ? (
                <button
                  key={c.date}
                  className={
                    'journal-cell' +
                    (c.today ? ' today' : '') +
                    (c.perfect ? ' perfect' : '') +
                    (c.done.length ? ' has' : '') +
                    (pick === c.date ? ' sel' : '')
                  }
                  onClick={() => setPick(pick === c.date ? null : c.date)}
                  aria-label={`${c.date}，完成 ${c.done.length} 项`}
                >
                  <span className="journal-day">{Number(c.date.slice(8, 10))}</span>
                  <span className="journal-dots">
                    {(['link', 'quiz', 'memory', 'dossier'] as DailyKind[]).map((k) => (
                      <i key={k} className={c.done.includes(k) ? 'on' : ''} style={{ background: c.done.includes(k) ? KIND_META[k].color : undefined }} />
                    ))}
                  </span>
                </button>
              ) : (
                <span key={`e${i}`} className="journal-cell empty" />
              ),
            )}
          </div>

          {picked && picked.date && (
            <div className="journal-pick">
              <b>{picked.date}</b>
              {picked.done.length === 0 ? (
                <span>这天没有做梦。</span>
              ) : (
                <span>
                  {picked.done.map((k) => KIND_META[k].zh).join(' · ')}
                  {picked.perfect ? ' · 四重梦境 ✓' : ''}
                </span>
              )}
              {isReplayableDailyKey(picked.date, today) && (
                <div className="journal-replay">
                  <span>按当日固定种子重玩：</span>
                  {(['link', 'quiz', 'memory', 'dossier'] as DailyKind[]).map((kind) => (
                    <button
                      key={kind}
                      className="btn sm"
                      onClick={() => onReplayDaily(kind, picked.date!)}
                    >
                      {DAILY_REPLAY_LABEL[kind]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="journal-legend">
            {(['link', 'quiz', 'memory', 'dossier'] as DailyKind[]).map((k) => (
              <span key={k}>
                <i style={{ background: KIND_META[k].color }} />
                {KIND_META[k].zh}
              </span>
            ))}
            <span className="journal-legend-perfect">金框 = 四种全清</span>
          </div>
        </section>

        <section className="case-card">
          <div className="eyebrow">PERSONAL BEST · 个人记录</div>
          <div className="journal-bests">
            <button
              className="journal-best"
              onClick={() =>
                q.bestScore > 0 &&
                setSharing({
                  kind: 'quiz',
                  title: '档案指认 · 纪录',
                  subtitle: 'CASE FILE · PERSONAL BEST',
                  score: q.bestScore,
                  lines: [`最长连对 ×${q.bestStreak}`, `累计答对 ${q.correct} / ${q.rounds}`],
                  date: today,
                })
              }
            >
              <span style={{ color: KIND_META.quiz.color }}>档案指认</span>
              <b>{q.bestScore}</b>
              <em>最长连对 ×{q.bestStreak} · 累计 {q.correct}/{q.rounds}</em>
            </button>
            <button
              className="journal-best"
              onClick={() =>
                m.wins > 0 &&
                setSharing({
                  kind: 'memory',
                  title: '红房间翻牌 · 纪录',
                  subtitle: 'RED ROOM · PERSONAL BEST',
                  score: Math.max(0, ...Object.values(m.best).map((b) => b.stars * 1000 - b.moves)),
                  lines: Object.entries(m.best).map(([k, b]) => `${k} · ${b.moves} 步 · ${'★'.repeat(b.stars)}`),
                  date: today,
                })
              }
            >
              <span style={{ color: KIND_META.memory.color }}>红房间翻牌</span>
              <b>{m.wins}</b>
              <em>次通关 · {Object.keys(m.best).length} 种牌桌</em>
            </button>
            <button
              className="journal-best"
              onClick={() =>
                ds.bestScore > 0 &&
                setSharing({
                  kind: 'dossier',
                  title: '一桩命案 · 纪录',
                  subtitle: 'DOSSIER · PERSONAL BEST',
                  score: ds.bestScore,
                  lines: [`已结案 ${ds.wins} 桩`, `最长连击 ×${ds.bestStreak}`, `正确率 ${ds.rounds > 0 ? Math.round((ds.correct / ds.rounds) * 100) : 0}%`],
                  date: today,
                })
              }
            >
              <span style={{ color: KIND_META.dossier.color }}>一桩命案</span>
              <b>{ds.bestScore}</b>
              <em>结案 {ds.wins} 桩 · 最长连击 ×{ds.bestStreak}</em>
            </button>
            <div className="journal-best static">
              <span style={{ color: KIND_META.link.color }}>连连看</span>
              <b>{Object.values(profile.progress.levels).filter((r) => r.clears > 0).length}</b>
              <em>关通关 · {Object.values(profile.progress.levels).reduce((a, r) => a + r.bestStars, 0)} 颗星 / 共 {LEVELS.length * 3}</em>
            </div>
          </div>
        </section>

        <section className="case-card">
          <div className="eyebrow">RECENT · 最近战绩</div>
          {profile.recent.length === 0 ? (
            <p className="journal-empty">还没有战绩。玩一局，这里会留下记录。</p>
          ) : (
            <div className="journal-recent">
              {profile.recent.map((r, i) => (
                <button
                  key={`${r.at}-${i}`}
                  className="journal-recent-row"
                  onClick={() =>
                    setSharing({ kind: r.kind, title: r.title, subtitle: r.sub, score: r.score, stars: r.stars, lines: r.lines, date: r.date })
                  }
                >
                  <span className="journal-recent-kind" style={{ color: KIND_META[r.kind].color }}>
                    {KIND_META[r.kind].en}
                  </span>
                  <span className="journal-recent-title">
                    {r.title}
                    <em>{r.date}</em>
                  </span>
                  <span className="journal-recent-score">{r.score}</span>
                </button>
              ))}
            </div>
          )}
          <p className="journal-note">点任意一条，生成一张可以保存 / 分享的战绩卡。</p>
        </section>

        <section className="case-card">
          <div className="eyebrow">WORKS · 作品线</div>
          <div className="journal-works">
            {Object.values(UNI).map((u) => (
              <span key={u.id} style={{ borderColor: u.color + '66', color: u.color }}>
                {u.zh}
              </span>
            ))}
            <em>共 {seenTotal} 张面孔入档</em>
          </div>
        </section>
      </div>

      {sharing && <ShareCard info={sharing} onClose={() => setSharing(null)} />}
    </div>
  );
}
