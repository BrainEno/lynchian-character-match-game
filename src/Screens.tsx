import { useState } from 'react';
import { CHARACTERS, CHAR_MAP, UNI, UNIVERSES, type UniverseId } from './data/characters';
import { CHAPTERS, CHAPTER_MASTERY_STARS, LEVELS } from './levels';
import { Portrait } from './art/Sprite';
import { SpriteCameo } from './art/SpriteCameo';
import { SPRITE_MAP, hasSprite } from './data/sprites';
import {
  TIERS,
  TIER_ORDER,
  UNIVERSE_FIRST_LEVEL,
  getCharacterTier,
  tierCounts,
  type CharacterTier,
} from './data/tiers';
import {
  TICKET_SYMBOL,
  canAffordAnyLockedSprite,
  getSpriteCost,
  isSpriteUnlocked,
} from './data/economy';
import { getLang, t, tierLabel, universeLevelLabel } from './i18n';
import { redeemSprite } from './storage';
import { mechanics } from './Game.tsx';
import { SettingsPanel } from './SettingsPanel';
import { HowTo } from './HowTo';
import { SaveTools } from './SaveTools';
import { guestCount, type Run } from './game';
import type { Save } from './storage';
import { dailyDoneSummary, dateKey, dailyPlan } from './daily';
import { currentStreak, dailyDoneOn, dailyDossierDoneOn, dailyQuizDoneOn, dailyMemoryDoneOn, collectionSummary } from './progress';

const FLOATERS: { id: string; x: string; y: string; rot: number; d: number; s: number }[] = [
  { id: 'cooper', x: '4%', y: '10%', rot: -2, d: 0, s: 1 },
  { id: 'laura', x: '11%', y: '56%', rot: 2, d: 1.2, s: 0.88 },
  { id: 'bob', x: '3%', y: '74%', rot: -1.5, d: 2.4, s: 0.82 },
  { id: 'giant', x: '84%', y: '10%', rot: 2, d: 0.6, s: 1 },
  { id: 'mystery', x: '88%', y: '50%', rot: -2, d: 1.8, s: 0.9 },
  { id: 'rabbit', x: '79%', y: '72%', rot: 1.5, d: 3, s: 0.84 },
  { id: 'audrey', x: '20%', y: '4%', rot: 1, d: 2, s: 0.72 },
  { id: 'frank', x: '72%', y: '4%', rot: -1, d: 3.4, s: 0.72 },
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
  const canRedeemNow = canAffordAnyLockedSprite(profile.credits, profile.seen, profile.unlockedSprites);
  const lang = getLang(profile.settings.lang);
  const tr = t(lang);
  return (
    <div className="screen title-screen" style={{ ['--accent' as string]: '#c41e1e', ['--glow' as string]: '#c41e1e' }}>
      <button type="button" className="title-ticket-pill" onClick={onGallery} title={tr.ticketBalanceTip}>
        <span className="ticket-mark">{TICKET_SYMBOL}</span>
        <b>{profile.credits}</b>
      </button>
      <div className="curtain" style={{ position: 'absolute', inset: 0 }} />
      <div className="floaters">
        {FLOATERS.map((f) => (
          <div
            key={f.id}
            className="floater"
            style={{
              left: f.x,
              top: f.y,
              width: 102 * f.s,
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
          <div className="eyebrow">{tr.eyebrow(CHARACTERS.length)}</div>
          <h1 className="title-h">{tr.title}</h1>
          <div className="title-en">{tr.titleEn}</div>
          <p className="title-lead">
            {tr.titleLead(CHARACTERS.length)}
          </p>
          <div className="menu">
            {savedRun ? (
              <button className="btn primary menu-main" onClick={onContinue}>
                {tr.continueGame(savedRun.levelId)}
              </button>
            ) : (
              <button className="btn primary menu-main" onClick={onStart}>
                {tr.startLink}
                <span className="btn-sub">{tr.startSub(CHARACTERS.length, LEVELS.length)}</span>
              </button>
            )}

            <div className="menu-label">{tr.gamesLabel}</div>
            <div className="shelf">
              <button className="shelf-card" onClick={onStart}>
                <span className="shelf-mark">01 / LINK</span>
                <b>{tr.gameLink}</b>
                <em>{tr.gameLinkDesc}</em>
                <span className="shelf-meta">{tr.gameLinkMeta(levelCleared, LEVELS.length)}</span>
              </button>
              <button className="shelf-card" onClick={onQuiz}>
                <span className="shelf-mark">02 / QUIZ</span>
                <b>{tr.gameQuiz}</b>
                <em>{tr.gameQuizDesc}</em>
                <span className="shelf-meta">{tr.gameQuizMeta(quizBest)}</span>
              </button>
              <button className="shelf-card" onClick={onMemory}>
                <span className="shelf-mark">03 / MEMORY</span>
                <b>{tr.gameMemory}</b>
                <em>{tr.gameMemoryDesc}</em>
                <span className="shelf-meta">{tr.gameMemoryMeta(memoryWins)}</span>
              </button>
              <button className="shelf-card" onClick={onDossier}>
                <span className="shelf-mark">04 / DOSSIER</span>
                <b>{tr.gameDossier}</b>
                <em>{tr.gameDossierDesc}</em>
                <span className="shelf-meta">{tr.gameDossierMeta(dossierBest)}</span>
              </button>
            </div>

            <div className="menu-label">{tr.dailyLabel}</div>
            <div className="menu-daily-row">
              <button className="btn menu-daily-btn" onClick={onDaily}>
                {tr.dailyLink}
                <span className="btn-sub">{doneToday ? tr.dailyDone : (lang === 'en' ? (dailyLevel?.en ?? `Lv. ${daily.levelId}`) : (dailyLevel?.zh ?? `第 ${daily.levelId} 关`))}</span>
              </button>
              <button className="btn menu-daily-btn" onClick={onQuizDaily}>
                {tr.dailyQuiz}
                <span className="btn-sub">{quizDailyDone ? tr.dailyDone : tr.dailyQuizSub}</span>
              </button>
              <button className="btn menu-daily-btn" onClick={onMemoryDaily}>
                {tr.dailyMemory}
                <span className="btn-sub">{memoryDailyDone ? tr.dailyDone : tr.dailyMemorySub}</span>
              </button>
              <button className="btn menu-daily-btn" onClick={onDossierDaily}>
                {tr.dailyDossier}
                <span className="btn-sub">{dossierDailyDone ? tr.dailyDone : tr.dailyDossierSub}</span>
              </button>
            </div>
            <div className="menu-streak">
              {streak > 0 ? tr.streakActive(streak) : tr.streakIdle}
              <span className="menu-streak-dots" aria-label={tr.todayCount(dailies.done, dailies.total)}>
                {dailies.items.map((it) => (
                  <i key={it.id} className={it.done ? 'on' : ''} title={`${it.label}${it.done ? ` · ${tr.dailyDone}` : ''}`} />
                ))}
                <em>{tr.todayCount(dailies.done, dailies.total)}</em>
              </span>
            </div>

            <div className="menu-links">
              <button className="btn" onClick={onJournal}>
                {tr.journal}
                <span className="btn-sub">{tr.journalSub}</span>
              </button>
              <button className="btn" onClick={onCase}>
                {tr.caseBoard}
                <span className="btn-sub">{tr.caseBoardSub}</span>
              </button>
            </div>
            <div className="menu-links">
              <button className="btn menu-gal-btn" onClick={onGallery}>
                {tr.gallery(seenN, CHARACTERS.length)}
                {canRedeemNow && <span className="menu-dot" aria-label="Redeemable" />}
              </button>
              <button className="btn" onClick={() => setShowHow(true)}>
                {tr.howTo}
              </button>
              <button className="btn" onClick={() => setShowSet(true)}>
                {tr.settings}
              </button>
            </div>
          </div>
          {!interacted && <div className="title-sound-hint">{tr.soundHint}</div>}
          <p className="title-disclaimer">{tr.disclaimer}</p>
        </div>
      </div>
      <div className="chev title-chev" />
      {showSet && (
        <div className="overlay">
          <div className="panel">
            <button className="close" onClick={() => setShowSet(false)} aria-label={tr.close}>
              ✕
            </button>
            <div className="eyebrow">SETTINGS</div>
            <h2>{tr.settingsTitle}</h2>
            <SettingsPanel profile={profile} onProfile={onProfile} />
            <h4 className="settings-subhead">
              {tr.saveDataHead}
            </h4>
            <SaveTools profile={profile} onImport={(next) => onProfile(() => next)} />
            <div className="row">
              <button
                className="btn sm"
                onClick={() => {
                  if (confirm(tr.clearSaveConfirm)) onReset();
                }}
              >
                {tr.clearSave}
              </button>
              <button className="btn primary sm" onClick={() => setShowSet(false)}>
                {tr.done}
              </button>
            </div>
            <p className="panel-footnote">{tr.saveFootnote}</p>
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
  const lang = getLang(profile.settings.lang);
  const tr = t(lang);
  return (
    <div className="screen levels-screen">
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          {tr.back}
        </button>
        <h2>{tr.selectLevel}</h2>
        <div style={{ flex: 1 }} />
        <div className="stars">
          ★ {totalStars} / {LEVELS.length * 3}
        </div>
      </div>
      <div className="scroll">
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
                      className={'lv-card' + (locked ? ' locked' : '')}
                      style={{ ['--accent' as string]: u.color, ['--glow' as string]: u.glow }}
                      disabled={locked}
                      onClick={() => onPlay(l.id)}
                    >
                      <span className="no">{String(l.id).padStart(2, '0')}</span>
                      <h3>{locked ? '？？？' : l.zh}</h3>
                      <div className="en">{locked ? 'Locked' : l.en}</div>
                      <div className="tags">
                        {!locked && <span className="tag">{l.cols}×{l.rows}</span>}
                        {!locked && mech.map((m) => <span className="tag" key={m}>{m}</span>)}
                        {!locked && guestCount(l) > 0 && <span className="tag guest">含跨宇宙客串 {guestCount(l)} 位</span>}
                      </div>
                      <div className="stars lv-stars-row">
                        {locked ? (
                          <span className="lv-locked-note">通关上一关解锁</span>
                        ) : (
                          [1, 2, 3].map((i) => <span key={i} className={i <= st ? '' : 'off'}>★</span>)
                        )}
                        {!locked && profile.best[l.id] ? <span className="lv-best-note">最高 {profile.best[l.id]}</span> : null}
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

export function Gallery({
  profile,
  onProfile,
  onBack,
}: {
  profile: Save;
  onProfile?: (f: (p: Save) => Save) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'all' | UniverseId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | CharacterTier>('all');
  const [detail, setDetail] = useState<string | null>(null);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [filter, setFilter] = useState<'all' | 'seen' | 'missing' | 'redeem'>('all');
  const [query, setQuery] = useState('');

  const openDetail = (id: string) => {
    setDetail(id);
    setCurtainOpen(false);
    setReplayKey((k) => k + 1);
  };

  const openCurtain = () => {
    setCurtainOpen(true);
    setReplayKey((k) => k + 1);
  };

  const handleRedeem = (id: string) => {
    const cost = getSpriteCost(id);
    if (!onProfile || profile.credits < cost || isSpriteUnlocked(id, profile.unlockedSprites)) return;
    onProfile((p) => redeemSprite(p, id, cost));
    setCurtainOpen(true);
    setReplayKey((k) => k + 1);
  };

  const allCounts = tierCounts(CHARACTERS.map((c) => c.id));
  const list = CHARACTERS.filter((c) => {
    const matchesUniverse = tab === 'all' || c.u === tab;
    const matchesTier = tierFilter === 'all' || getCharacterTier(c.id) === tierFilter;
    const seen = (profile.seen[c.id] ?? 0) > 0;
    const redeemable = hasSprite(c.id) && !isSpriteUnlocked(c.id, profile.unlockedSprites);
    const matchesStatus =
      filter === 'all' || (filter === 'seen' ? seen : filter === 'missing' ? !seen : redeemable);
    const needle = query.trim().toLocaleLowerCase();
    const matchesQuery = !needle || `${c.zh} ${c.en} ${c.work}`.toLocaleLowerCase().includes(needle);
    return matchesUniverse && matchesTier && matchesStatus && matchesQuery;
  });
  const seenN = CHARACTERS.filter((c) => (profile.seen[c.id] ?? 0) > 0).length;
  const dc = detail ? CHAR_MAP[detail] : null;
  const dTier = dc ? TIERS[getCharacterTier(dc.id)] : null;
  const dHasSprite = dc ? hasSprite(dc.id) : false;
  const dUnlocked = dc ? isSpriteUnlocked(dc.id, profile.unlockedSprites) : false;
  const dCost = dc ? getSpriteCost(dc.id) : 0;
  const dCanAfford = profile.credits >= dCost;
  const lang = getLang(profile.settings.lang);
  const tr = t(lang);
  return (
    <div className="screen gallery-screen">
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>
          {tr.back}
        </button>
        <h2>{tr.galleryTitle}</h2>
        <div style={{ flex: 1 }} />
        <div className="ticket-pill" title={tr.ticketBalanceTip}>
          <span className="ticket-mark">{TICKET_SYMBOL}</span>
          <b>{profile.credits}</b>
        </div>
        <div className="stat gallery-count">
          {tr.collectedCount} <b>{seenN}</b> / {CHARACTERS.length}
        </div>
      </div>
      <div className="tabs">
        <button className={'tab' + (tab === 'all' ? ' on' : '')} style={{ ['--c' as string]: '#141210' }} onClick={() => setTab('all')}>
          {tr.all}
        </button>
        {UNIVERSES.map((u) => {
          const total = CHARACTERS.filter((c) => c.u === u.id).length;
          const got = CHARACTERS.filter((c) => c.u === u.id && (profile.seen[c.id] ?? 0) > 0).length;
          return (
            <button key={u.id} className={'tab' + (tab === u.id ? ' on' : '')} style={{ ['--c' as string]: u.color }} onClick={() => setTab(u.id)}>
              {lang === 'en' ? u.en : u.zh} {got}/{total}
            </button>
          );
        })}
      </div>
      <div className="gallery-tools">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={tr.searchPlaceholder}
          aria-label={tr.searchPlaceholder}
        />
        <div className="gallery-tier-filter" role="group" aria-label={tr.allTiers}>
          <button className={'btn sm' + (tierFilter === 'all' ? ' on' : '')} onClick={() => setTierFilter('all')}>
            {tr.allTiers}
          </button>
          {TIER_ORDER.map((tid) => (
            <button
              key={tid}
              className={`btn sm tier-chip tier-${tid}` + (tierFilter === tid ? ' on' : '')}
              onClick={() => setTierFilter(tid)}
            >
              {TIERS[tid].short} · {tierLabel(tid, lang)} {allCounts[tid]}
            </button>
          ))}
        </div>
        <div className="gallery-status" role="group" aria-label="Status">
          {(['all', 'seen', 'missing', 'redeem'] as const).map((value) => (
            <button key={value} className={'btn sm' + (filter === value ? ' on' : '')} onClick={() => setFilter(value)}>
              {value === 'all' ? tr.filterAll : value === 'seen' ? tr.filterSeen : value === 'missing' ? tr.filterMissing : tr.filterRedeem}
            </button>
          ))}
          <span>{tr.countPeople(list.length)}</span>
        </div>
      </div>
      <div className="scroll">
        {list.length === 0 ? <p className="gallery-empty">{tr.emptyGallery}</p> : (
          <div className="gal-grid">
            {list.map((c) => {
              const got = (profile.seen[c.id] ?? 0) > 0;
              const tier = getCharacterTier(c.id);
              const tierMeta = TIERS[tier];
              const animated = hasSprite(c.id);
              const unlocked = animated && isSpriteUnlocked(c.id, profile.unlockedSprites);
              const cost = animated ? getSpriteCost(c.id) : 0;
              return (
                <button
                  key={c.id}
                  className={`gal-card tier-${tier}` + (got ? '' : ' locked')}
                  style={{ ['--c' as string]: UNI[c.u].color }}
                  onClick={() => got && openDetail(c.id)}
                  aria-label={got ? `${lang === 'en' ? c.en : c.zh} (${tierLabel(tier, lang)})` : tr.locked}
                >
                  <span className={`gal-tier-badge tier-${tier}`}>{tierMeta.short} · {tierLabel(tier, lang)}</span>
                  {animated && (
                    <span className={`gal-sprite-badge${unlocked ? ' is-unlocked' : ' is-locked'}`}>
                      {unlocked ? tr.badgeDynamic : `${TICKET_SYMBOL} ${cost}`}
                    </span>
                  )}
                  <div className="frame">
                    <Portrait id={c.id} className="art" />
                  </div>
                  <div className="cap">
                    {got ? (lang === 'en' ? c.en : c.zh) : '？？？'}
                    <i>{got ? (lang === 'en' ? c.zh : c.en) : `${lang === 'en' ? UNI[c.u].en : UNI[c.u].zh} · ${universeLevelLabel(UNIVERSE_FIRST_LEVEL[c.u], lang)}`}</i>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {dc && dTier && (
        <div className="overlay" onClick={() => setDetail(null)}>
          <div className={`panel detail-panel tier-${dTier.id}`} style={{ maxWidth: 760, ['--accent' as string]: UNI[dc.u].color, ['--glow' as string]: UNI[dc.u].glow }} onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setDetail(null)} aria-label={tr.close}>
              ✕
            </button>
            <div className="detail" style={{ ['--c' as string]: UNI[dc.u].color }}>
              <div className="big">
                <Portrait id={dc.id} className="art" />
              </div>
              <div className="info">
                <div className="detail-meta-row">
                  <span className={`gal-tier-pill tier-${dTier.id}`}>{dTier.short} · {tierLabel(dTier.id, lang)} / {dTier.en}</span>
                  <span className="detail-level-hint">{universeLevelLabel(UNIVERSE_FIRST_LEVEL[dc.u], lang)}</span>
                </div>
                <div className="work">{dc.work}</div>
                <h3>{lang === 'en' ? dc.en : dc.zh}</h3>
                <div className="en">{lang === 'en' ? dc.zh : dc.en}</div>
                <p>{dc.line}</p>
                <div className="eyebrow">{tr.seenTimes(profile.seen[dc.id])}</div>
                {dHasSprite ? (
                  <div className="detail-cameo">
                    <button
                      type="button"
                      className={`detail-cameo-stage red-curtain-stage${dUnlocked && curtainOpen ? ' is-open' : ''}`}
                      onClick={() => {
                        if (!dUnlocked) {
                          if (dCanAfford) handleRedeem(dc.id);
                          return;
                        }
                        if (curtainOpen) setReplayKey((k) => k + 1);
                        else openCurtain();
                      }}
                      title={
                        !dUnlocked
                          ? dCanAfford
                            ? tr.redeemBtn(TICKET_SYMBOL, dCost)
                            : tr.ticketShortfall(TICKET_SYMBOL, dCost - profile.credits)
                          : curtainOpen
                            ? tr.replayAction
                            : tr.openCurtain
                      }
                      aria-label={tr.openCurtain}
                    >
                      <SpriteCameo id={dc.id} variant="pose" size={120} playKey={replayKey} loop paused={!dUnlocked || !curtainOpen} />
                      <span className="red-curtain-valance" aria-hidden="true" />
                      <span className="red-curtain-panel is-left" aria-hidden="true" />
                      <span className="red-curtain-panel is-right" aria-hidden="true" />
                      {!dUnlocked ? (
                        <span className="red-curtain-cue is-lock">{TICKET_SYMBOL} {dCost}</span>
                      ) : !curtainOpen ? (
                        <span className="red-curtain-cue">{tr.openCurtain}</span>
                      ) : null}
                    </button>
                    <div className="detail-cameo-meta">
                      <span className="detail-cameo-eyebrow">
                        {dUnlocked ? tr.unlockedAllModes : tr.lockedRedCurtain}
                      </span>
                      <span>{SPRITE_MAP[dc.id].caption}</span>
                      <div className="detail-cameo-actions">
                        {!dUnlocked ? (
                          dCanAfford ? (
                            <button type="button" className="btn sm primary" onClick={() => handleRedeem(dc.id)}>
                              {tr.redeemBtn(TICKET_SYMBOL, dCost)}
                            </button>
                          ) : (
                            <span className="ticket-shortfall">
                              {tr.ticketShortfall(TICKET_SYMBOL, dCost - profile.credits)}
                            </span>
                          )
                        ) : curtainOpen ? (
                          <>
                            <button type="button" className="btn sm primary" onClick={() => setReplayKey((k) => k + 1)}>
                              {tr.replayAction}
                            </button>
                            <button type="button" className="btn sm" onClick={() => setCurtainOpen(false)}>
                              {tr.closeCurtain}
                            </button>
                          </>
                        ) : (
                          <button type="button" className="btn sm primary" onClick={openCurtain}>
                            {tr.openCurtain}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : dTier.id === 'iconic' ? (
                  <div className="detail-cameo detail-cameo-upcoming">
                    <div className="detail-cameo-meta">
                      <span className="detail-cameo-eyebrow">{tr.upcomingEyebrow}</span>
                      <span>{tr.upcomingDesc}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
