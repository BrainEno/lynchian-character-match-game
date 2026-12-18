import { useEffect, useRef, useState } from 'react';
import { CHARACTERS, CHAR_MAP, UNI, UNIVERSES, type UniverseId } from './data/characters';
import { CHAPTERS, CHAPTER_MASTERY_STARS, LEVELS } from './levels';
import { Portrait } from './art/Sprite';
import { mechanics } from './Game.tsx';
import { SettingsPanel } from './SettingsPanel';
import { HowTo } from './HowTo';
import { SaveTools } from './SaveTools';
import { guestCount, type Run } from './game';
import type { Save } from './storage';
import { dailyDoneSummary, dateKey, dailyPlan } from './daily';
import { currentStreak, dailyDoneOn, dailyDossierDoneOn, dailyQuizDoneOn, dailyMemoryDoneOn, collectionSummary } from './progress';

const FLOATERS: { id: string; x: string; y: string; rot: number; d: number; s: number }[] = [
  { id: 'cooper', x: '5%', y: '12%', rot: -6, d: 0, s: 1 },
  { id: 'laura', x: '16%', y: '58%', rot: 5, d: 1.2, s: 0.85 },
  { id: 'bob', x: '4%', y: '76%', rot: -4, d: 2.4, s: 0.8 },
  { id: 'giant', x: '84%', y: '10%', rot: 6, d: 0.6, s: 1 },
  { id: 'mystery', x: '90%', y: '52%', rot: -5, d: 1.8, s: 0.9 },
  { id: 'rabbit', x: '76%', y: '72%', rot: 4, d: 3, s: 0.85 },
  { id: 'audrey', x: '24%', y: '4%', rot: 3, d: 2, s: 0.7 },
  { id: 'frank', x: '70%', y: '4%', rot: -3, d: 3.4, s: 0.7 },
];

export function TitleScreen({
  profile,
  onProfile,
  savedRun,
  interacted,
  onContinue,
  onStart,
  onDaily,
  onQuiz,
  onQuizDaily,
  onMemory,
  onMemoryDaily,
  onDossier,
  onDossierDaily,
  onCase,
  onGallery,
  onJournal,
  onReset,
}: {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  savedRun: Run | null;
  interacted: boolean;
  onContinue: () => void;
  onStart: () => void;
  onDaily: () => void;
  onQuiz: () => void;
  onQuizDaily: () => void;
  onMemory: () => void;
  onMemoryDaily: () => void;
  onDossier: () => void;
  onDossierDaily: () => void;
  onCase: () => void;
  onGallery: () => void;
  onJournal: () => void;
  onReset: () => void;
}) {
  const [showSet, setShowSet] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const seenN = collectionSummary(profile.seen).have;
  const today = dateKey();
  const daily = dailyPlan(today);
  const dailyLevel = LEVELS.find((l) => l.id === daily.levelId);
  const doneToday = dailyDoneOn(profile.progress.daily, today);
  const quizDailyDone = dailyQuizDoneOn(profile.progress.daily, today);
  const memoryDailyDone = dailyMemoryDoneOn(profile.progress.daily, today);
  const streak = currentStreak(profile.progress.daily, today);
  const quizBest = profile.progress.quiz?.bestScore ?? 0;
  const memoryWins = Object.keys(profile.progress.memory?.best ?? {}).length;
  const levelCleared = Object.values(profile.progress.levels ?? {}).filter((r) => r.clears > 0).length;
  const dossierBest = profile.progress.dossier?.bestScore ?? 0;
  const dossierDailyDone = dailyDossierDoneOn(profile.progress.daily, today);
  const dailies = dailyDoneSummary(profile.progress, today);
  return (
    <div className="screen" style={{ ['--accent' as string]: '#c8283a', ['--glow' as string]: '#ff5a5a' }}>
      <div className="curtain" style={{ position: 'absolute', inset: 0 }} />
      <div className="floaters">
        {FLOATERS.map((f) => (
          <div
            key={f.id}
            className="floater"
            style={{
              left: f.x,
              top: f.y,
              width: 96 * f.s,
              borderColor: UNI[CHAR_MAP[f.id].u].color,
              animationDelay: f.d + 's',
              ['--rot' as string]: f.rot + 'deg',
            }}
          >
            <Portrait id={f.id} className="art" />
          </div>
        ))}
      </div>
      <div className="title-scroll">
        <div className="title-wrap">
        <div className="eyebrow">A Lynchian Puzzle Collection</div>
        <h1 className="title-h" style={{ margin: '14px 0 0' }}>
          红房间
        </h1>
        <div className="title-en">THE RED ROOM</div>
        <p style={{ marginTop: 22, color: '#f0d6c6', letterSpacing: '.12em', fontSize: '.95rem', textShadow: '0 0 8px #000' }}>
          {CHARACTERS.length} 张面孔，四种玩法，一条会拐弯的闪电。
        </p>
        <div className="menu">
          {savedRun ? (
            <button className="btn primary menu-main" onClick={onContinue}>
              继续游戏 · 第 {savedRun.levelId} 关
            </button>
          ) : (
            <button className="btn primary menu-main" onClick={onStart}>
              开始 · 连连看
              <span className="btn-sub">{CHARACTERS.length} 张面孔 · {LEVELS.length} 个关卡</span>
            </button>
          )}

          <div className="menu-label">四种玩法 · GAMES</div>
          <div className="shelf">
            <button className="shelf-card" onClick={onStart}>
              <span className="shelf-mark">LINK</span>
              <b>红房间连连看</b>
              <em>配对同一位角色的两张卡</em>
              <span className="shelf-meta">{levelCleared} / {LEVELS.length} 关</span>
            </button>
            <button className="shelf-card" onClick={onQuiz}>
              <span className="shelf-mark">QUIZ</span>
              <b>档案指认</b>
              <em>看脸、看台词、看出处</em>
              <span className="shelf-meta">{quizBest > 0 ? `最高 ${quizBest} 分` : '五种模式'}</span>
            </button>
            <button className="shelf-card" onClick={onMemory}>
              <span className="shelf-mark">MEMORY</span>
              <b>红房间翻牌</b>
              <em>翻开红幕，记住每一张脸</em>
              <span className="shelf-meta">{memoryWins > 0 ? `通关 ${memoryWins} 种牌桌` : '七种牌桌'}</span>
            </button>
            <button className="shelf-card" onClick={onDossier}>
              <span className="shelf-mark">DOSSIER</span>
              <b>一桩命案</b>
              <em>三条证据，把凶手推给库珀</em>
              <span className="shelf-meta">{dossierBest > 0 ? `最高 ${dossierBest} 分` : '推理 · 新'}</span>
            </button>
          </div>

          <div className="menu-label">今日梦境 · DAILY</div>
          <div className="menu-daily-row">
            <button className="btn menu-daily-btn" onClick={onDaily}>
              连连看
              <span className="btn-sub">{doneToday ? '已完成' : dailyLevel?.zh ?? `第 ${daily.levelId} 关`}</span>
            </button>
            <button className="btn menu-daily-btn" onClick={onQuizDaily}>
              指认
              <span className="btn-sub">{quizDailyDone ? '已完成' : '5 题'}</span>
            </button>
            <button className="btn menu-daily-btn" onClick={onMemoryDaily}>
              翻牌
              <span className="btn-sub">{memoryDailyDone ? '已完成' : '一盘'}</span>
            </button>
            <button className="btn menu-daily-btn" onClick={onDossierDaily}>
              案卷
              <span className="btn-sub">{dossierDailyDone ? '已完成' : '一桩'}</span>
            </button>
          </div>
          <div className="menu-streak">
            {streak > 0 ? `连续 ${streak} 天回到红房间` : '新的一天 · 每日挑战会一直保留'}
            <span className="menu-streak-dots" aria-label={`今日完成 ${dailies.done} / ${dailies.total}`}>
              {dailies.items.map((it) => (
                <i key={it.id} className={it.done ? 'on' : ''} title={`${it.label}${it.done ? ' · 已完成' : ''}`} />
              ))}
              <em>今日 {dailies.done}/{dailies.total}</em>
            </span>
          </div>

          <div className="menu-links">
            <button className="btn" onClick={onJournal}>
              梦境日志
              <span className="btn-sub">日历 · 战绩 · 分享</span>
            </button>
            <button className="btn" onClick={onCase}>
              案件总览
              <span className="btn-sub">进度与成就</span>
            </button>
          </div>
          <div className="menu-links">
            <button className="btn" onClick={onGallery}>
              收藏馆 {seenN}/{CHARACTERS.length}
            </button>
            <button className="btn" onClick={() => setShowHow(true)}>
              玩法
            </button>
            <button className="btn" onClick={() => setShowSet(true)}>
              设置
            </button>
          </div>
        </div>
        {!interacted && <div style={{ marginTop: 18, opacity: 0.6, fontSize: '.78rem', letterSpacing: '.3em' }}>点击任意处 · 开启声音</div>}
        </div>
      </div>
      <div className="chev" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 42, zIndex: 3, borderTop: '3px solid #000', opacity: 0.92 }} />
      {showSet && (
        <div className="overlay">
          <div className="panel">
            <button className="close" onClick={() => setShowSet(false)} aria-label="关闭">
              ✕
            </button>
            <div className="eyebrow">SETTINGS</div>
            <h2>设置</h2>
            <SettingsPanel profile={profile} onProfile={onProfile} />
            <h4 style={{ margin: '16px 0 6px', fontSize: '.75rem', letterSpacing: '.4em', color: '#c8a99a', fontWeight: 600 }}>
              存档 · SAVE DATA
            </h4>
            <SaveTools profile={profile} onImport={(next) => onProfile(() => next)} />
            <div className="row">
              <button
                className="btn sm"
                onClick={() => {
                  if (confirm('确定要清除全部存档（进度、收藏、设置）吗？')) onReset();
                }}
              >
                清除存档
              </button>
              <button className="btn primary sm" onClick={() => setShowSet(false)}>
                完成
              </button>
            </div>
            <p style={{ fontSize: '.72rem', opacity: 0.6, margin: '12px 0 0' }}>进度、星级、收藏与棋盘会自动保存在本机浏览器中。</p>
          </div>
        </div>
      )}
      {showHow && <HowTo onClose={() => setShowHow(false)} />}
    </div>
  );
}

export function LevelSelect({
  profile,
  onBack,
  onPlay,
}: {
  profile: Save;
  onBack: () => void;
  onPlay: (id: number) => void;
}) {
  const totalStars = LEVELS.reduce((a, l) => a + (profile.stars[l.id] || 0), 0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // 资深玩家向：进入选关页自动滚到「当前待打的那一关」，60 关之后不用再手动翻找
  useEffect(() => {
    const next = LEVELS.find((l) => l.id <= profile.unlocked && !(profile.stars[l.id] > 0));
    if (!next) return;
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-level="${next.id}"]`);
    el?.scrollIntoView({ block: 'center' });
    // profile.unlocked / stars 变化（通关后重进）时重新定位
  }, [profile.unlocked, profile.stars]);
  return (
    <div className="screen" style={{ background: 'radial-gradient(ellipse at 50% 0%, #3a0810, #050305 70%)' }}>
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          ← 返回
        </button>
        <h2>选择关卡</h2>
        <div style={{ flex: 1 }} />
        <div className="stars">
          ★ {totalStars} / {LEVELS.length * 3}
        </div>
      </div>
      <div className="scroll" ref={scrollRef}>
        {CHAPTERS.map((chapter) => {
          const chapterLevels = LEVELS.filter((l) => l.id >= chapter.firstLevel && l.id <= chapter.lastLevel);
          const cleared = chapterLevels.filter((l) => (profile.stars[l.id] ?? 0) > 0).length;
          const stars = chapterLevels.reduce((sum, l) => sum + (profile.stars[l.id] ?? 0), 0);
          const mastered = stars >= CHAPTER_MASTERY_STARS;
          return (
            <section className="chapter-section" key={chapter.id}>
              <header className="chapter-head">
                <div>
                  <div className="eyebrow">{chapter.subtitle} · {String(chapter.firstLevel).padStart(2, '0')}–{String(chapter.lastLevel).padStart(2, '0')}</div>
                  <h3>{chapter.title}</h3>
                  <p>{chapter.focus}</p>
                </div>
                <div className="chapter-progress">
                  <b>{cleared}/{chapterLevels.length}</b> 通关
                  <span className={mastered ? 'chapter-mastered' : ''}>★ {stars}/{chapterLevels.length * 3} · {mastered ? '章节精通' : `精通目标 ${CHAPTER_MASTERY_STARS} 星`}</span>
                </div>
              </header>
              <div className="lv-grid">
                {chapterLevels.map((l) => {
                  const locked = l.id > profile.unlocked;
                  const st = profile.stars[l.id] || 0;
                  const u = UNI[l.theme];
                  const mech = mechanics(l);
                  return (
                    <button
                      key={l.id}
                      data-level={l.id}
                      className={'lv-card' + (locked ? ' locked' : '')}
                      style={{ ['--accent' as string]: u.color, ['--glow' as string]: u.glow }}
                      disabled={locked}
                      onClick={() => onPlay(l.id)}
                    >
                      <span className="no">{l.id}</span>
                      <h3>{locked ? '？？？' : l.zh}</h3>
                      <div className="en">{locked ? 'Locked' : l.en}</div>
                      <div className="tags">
                        {!locked && <span className="tag">{l.cols}×{l.rows}</span>}
                        {!locked && mech.map((m) => <span className="tag" key={m}>{m}</span>)}
                        {!locked && guestCount(l) > 0 && <span className="tag guest">含跨宇宙客串 {guestCount(l)} 位</span>}
                      </div>
                      <div style={{ marginTop: 10, fontSize: '.85rem' }} className="stars">
                        {locked ? (
                          <span style={{ color: '#aaa', textShadow: 'none' }}>🔒 通关上一关解锁</span>
                        ) : (
                          [1, 2, 3].map((i) => <span key={i} className={i <= st ? '' : 'off'}>★</span>)
                        )}
                        {!locked && profile.best[l.id] ? <span style={{ color: '#cdb9a6', textShadow: 'none', marginLeft: 8, fontSize: '.72rem' }}>最高 {profile.best[l.id]}</span> : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function Gallery({ profile, onBack }: { profile: Save; onBack: () => void }) {
  const [tab, setTab] = useState<'all' | UniverseId>('all');
  const [detail, setDetail] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'seen' | 'missing'>('all');
  const [query, setQuery] = useState('');
  const list = CHARACTERS.filter((c) => {
    const matchesUniverse = tab === 'all' || c.u === tab;
    const seen = (profile.seen[c.id] ?? 0) > 0;
    const matchesStatus = filter === 'all' || (filter === 'seen' ? seen : !seen);
    const needle = query.trim().toLocaleLowerCase();
    const matchesQuery = !needle || `${c.zh} ${c.en} ${c.work}`.toLocaleLowerCase().includes(needle);
    return matchesUniverse && matchesStatus && matchesQuery;
  });
  const seenN = CHARACTERS.filter((c) => (profile.seen[c.id] ?? 0) > 0).length;
  const dc = detail ? CHAR_MAP[detail] : null;
  return (
    <div className="screen" style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a0a2a, #050305 70%)' }}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="warp" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3" result="n">
            <animate attributeName="baseFrequency" dur="11s" values="0.012 0.03;0.02 0.06;0.012 0.03" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </svg>
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          ← 返回
        </button>
        <h2>收藏馆</h2>
        <div style={{ flex: 1 }} />
        <div className="stat" style={{ letterSpacing: '.15em' }}>
          已收录 <b style={{ color: '#ffd9a8' }}>{seenN}</b> / {CHARACTERS.length}
        </div>
      </div>
      <div className="tabs">
        <button className={'tab' + (tab === 'all' ? ' on' : '')} style={{ ['--c' as string]: '#7a1a2a' }} onClick={() => setTab('all')}>
          全部
        </button>
        {UNIVERSES.map((u) => {
          const total = CHARACTERS.filter((c) => c.u === u.id).length;
          const got = CHARACTERS.filter((c) => c.u === u.id && (profile.seen[c.id] ?? 0) > 0).length;
          return (
            <button key={u.id} className={'tab' + (tab === u.id ? ' on' : '')} style={{ ['--c' as string]: u.color }} onClick={() => setTab(u.id)}>
              {u.zh} {got}/{total}
            </button>
          );
        })}
      </div>
      <div className="gallery-tools">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索角色、作品…"
          aria-label="搜索角色与作品"
        />
        <div className="gallery-status" role="group" aria-label="收藏状态筛选">
          {(['all', 'seen', 'missing'] as const).map((value) => (
            <button key={value} className={'btn sm' + (filter === value ? ' on' : '')} onClick={() => setFilter(value)}>
              {value === 'all' ? '全部' : value === 'seen' ? '已收录' : '未收录'}
            </button>
          ))}
          <span>{list.length} 位</span>
        </div>
      </div>
      <div className="scroll">
        {list.length === 0 ? <p className="gallery-empty">没有符合条件的档案。</p> : (
        <div className="gal-grid">
          {list.map((c) => {
            const got = (profile.seen[c.id] ?? 0) > 0;
            return (
              <button
                key={c.id}
                className={'gal-card' + (got ? '' : ' locked')}
                style={{ ['--c' as string]: UNI[c.u].color }}
                onClick={() => got && setDetail(c.id)}
                aria-label={got ? c.zh : '未收录'}
              >
                <div className="frame">
                  <Portrait id={c.id} className="art" />
                </div>
                <div className="cap">
                  {got ? c.zh : '？？？'}
                  <i>{got ? c.en : UNI[c.u].zh}</i>
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>
      {dc && (
        <div className="overlay" onClick={() => setDetail(null)}>
          <div className="panel detail-panel" style={{ maxWidth: 760, ['--accent' as string]: UNI[dc.u].color, ['--glow' as string]: UNI[dc.u].glow }} onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setDetail(null)} aria-label="关闭">
              ✕
            </button>
            <div className="detail" style={{ ['--c' as string]: UNI[dc.u].color }}>
              <div className="big" style={{ filter: 'url(#warp)' }}>
                <Portrait id={dc.id} className="art" />
              </div>
              <div className="info">
                <div className="work">{dc.work}</div>
                <h3>{dc.zh}</h3>
                <div className="en">{dc.en}</div>
                <p>{dc.line}</p>
                <div className="eyebrow">连过 {profile.seen[dc.id]} 次</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
