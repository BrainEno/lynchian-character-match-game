import { useCallback, useEffect, useMemo, useState } from 'react';
import Game from './Game.tsx';
import { Gallery, LevelSelect, TitleScreen } from './Screens';
import { Quiz } from './Quiz';
import { Memory } from './Memory';
import { CaseBoard } from './CaseBoard';
import { Journal } from './Journal';
import { Dossier } from './Dossier';
import { AdminAnalytics } from './AdminAnalytics';
import { SplashIntro } from './SplashIntro';
import { SpriteSheet } from './art/Sprite';
import { audio } from './audio';
import { sendPageview } from './analytics';
import { getLang, t } from './i18n';
import { dailyBoard, dailyDossierSeed, dailyMemoryPlan, dailyQuizPlan, dateKey, type DailyMemorySizeId } from './daily';
import { loadRun, loadSave, resetAll, writeRun, writeSave, defaultSave, claimDailyLogin, type Save } from './storage';
import { TICKET_SYMBOL } from './data/economy';
import type { Grid, Run } from './game';

type Screen = 'title' | 'levels' | 'game' | 'gallery' | 'quiz' | 'memory' | 'dossier' | 'case' | 'journal' | 'admin';

function makeGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  if (!x) return '';
  const d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return `url(${c.toDataURL()})`;
}

export default function App() {
  const [profile, setProfile] = useState<Save>(() => loadSave());
  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('admin') === '1' || window.location.hash === '#/admin') return 'admin';
    }
    return 'title';
  });
  const lang = getLang(profile.settings.lang);
  const tr = t(lang);
  const [levelId, setLevelId] = useState(1);
  const [resume, setResume] = useState<Run | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [dailyKey, setDailyKey] = useState<string | null>(null);
  const [dailyGrid, setDailyGrid] = useState<Grid | undefined>(undefined);
  const [quizDailyKey, setQuizDailyKey] = useState<string | null>(null);
  const [quizDailySeed, setQuizDailySeed] = useState<number | undefined>(undefined);
  const [memoryDailyKey, setMemoryDailyKey] = useState<string | null>(null);
  const [memoryDailySeed, setMemoryDailySeed] = useState<number | undefined>(undefined);
  const [memoryDailySizeId, setMemoryDailySizeId] = useState<DailyMemorySizeId | undefined>(undefined);
  const [dossierDailyKey, setDossierDailyKey] = useState<string | null>(null);
  const [dossierDailySeed, setDossierDailySeed] = useState<number | undefined>(undefined);
  /** 每次打开页面先播放一次红房间开场动画（跳过 admin 页面） */
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('admin') === '1' || window.location.hash === '#/admin') return false;
    }
    return true;
  });
  const [loginToast, setLoginToast] = useState<{ reward: number; streak: number } | null>(null);
  const grain = useMemo(() => makeGrain(), []);

  const onProfile = useCallback((f: (p: Save) => Save) => setProfile((p) => f(p)), []);

  // 每日首次打开自动签到发放梦境票
  useEffect(() => {
    const today = dateKey();
    setProfile((p) => {
      const res = claimDailyLogin(p, today);
      if (!res) return p;
      setLoginToast({ reward: res.reward, streak: res.streak });
      return res.save;
    });
  }, []);

  useEffect(() => {
    if (!loginToast) return;
    const t = window.setTimeout(() => setLoginToast(null), 4600);
    return () => clearTimeout(t);
  }, [loginToast]);

  // 同步文档 lang 与第一方浏览统计（admin 页面不上报）
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  }, [lang]);

  useEffect(() => {
    if (screen === 'admin') return;
    sendPageview(screen === 'title' ? '/' : `/${screen}`, lang);
  }, [screen, lang]);

  // 自动存档
  useEffect(() => {
    writeSave(profile);
  }, [profile]);

  // 系统偏好「减弱动态效果」时，即使没手动打开设置也一并降级
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const apply = () => document.documentElement.classList.toggle('os-reduce', mq.matches);
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  // 首次交互后启动音频
  useEffect(() => {
    const h = () => {
      audio.unlock();
      setInteracted(true);
    };
    window.addEventListener('pointerdown', h, { once: true });
    window.addEventListener('keydown', h, { once: true });
    return () => {
      window.removeEventListener('pointerdown', h);
      window.removeEventListener('keydown', h);
    };
  }, []);

  // 菜单与常规 UI 按钮统一点击音效（跳过连连看卡片，避免与 audio.select() 重复）
  useEffect(() => {
    const onUiClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button, [role="button"]') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      if (btn.classList.contains('tile') || btn.classList.contains('splash-intro')) return;
      audio.uiClick();
    };
    document.addEventListener('click', onUiClick, true);
    return () => document.removeEventListener('click', onUiClick, true);
  }, []);

  const s = profile.settings;
  useEffect(() => {
    audio.setMusicVol(s.musicVol);
  }, [s.musicVol]);
  useEffect(() => {
    audio.setSfxVol(s.sfxVol);
  }, [s.sfxVol]);
  useEffect(() => {
    audio.setTrack(s.track);
  }, [s.track]);
  useEffect(() => {
    if (!interacted) return;
    if (s.music) void audio.start();
    else audio.stop();
  }, [s.music, interacted]);

  const savedRun = useMemo(() => (screen === 'title' ? loadRun() : null), [screen]);

  const startLevel = (id: number, r: Run | null = null) => {
    if (!r) writeRun(null);
    setLevelId(id);
    setResume(r);
    setDailyKey(null);
    setDailyGrid(undefined);
    setAttempt((a) => a + 1);
    setScreen('game');
  };

  const startDaily = (key: string = dateKey()) => {
    const board = dailyBoard(key);
    setLevelId(board.level.id);
    setResume(null);
    setDailyKey(key);
    setDailyGrid(board.grid);
    setAttempt((a) => a + 1);
    setScreen('game');
  };

  const startQuiz = (daily: boolean, replayKey?: string) => {
    if (daily) {
      const key = replayKey ?? dateKey();
      const plan = dailyQuizPlan(key);
      setQuizDailyKey(key);
      setQuizDailySeed(plan.seed);
    } else {
      setQuizDailyKey(null);
      setQuizDailySeed(undefined);
    }
    setAttempt((a) => a + 1);
    setScreen('quiz');
  };

  const startDossier = (daily: boolean, replayKey?: string) => {
    if (daily) {
      const key = replayKey ?? dateKey();
      setDossierDailyKey(key);
      setDossierDailySeed(dailyDossierSeed(key));
    } else {
      setDossierDailyKey(null);
      setDossierDailySeed(undefined);
    }
    setAttempt((a) => a + 1);
    setScreen('dossier');
  };

  const startMemory = (daily: boolean, replayKey?: string) => {
    if (daily) {
      const key = replayKey ?? dateKey();
      const plan = dailyMemoryPlan(key);
      setMemoryDailyKey(key);
      setMemoryDailySeed(plan.seed);
      setMemoryDailySizeId(plan.sizeId);
    } else {
      setMemoryDailyKey(null);
      setMemoryDailySeed(undefined);
      setMemoryDailySizeId(undefined);
    }
    setAttempt((a) => a + 1);
    setScreen('memory');
  };

  const isDaily = dailyKey !== null && screen === 'game';

  // 滤镜开关：关闭后不再渲染扫描线 / 颗粒 / 闪烁，界面更「干净」，也省电
  const fxOn = s.fxScanlines === true;
  const reduce = s.reduceMotion === true;

  return (
    <div
      className={['app', fxOn ? 'fx-on' : 'fx-off', reduce ? 'reduce-motion' : '', s.safeArea === false ? 'no-safe' : '']
        .filter(Boolean)
        .join(' ')}
      style={{ ['--grain' as string]: grain }}
    >
      <SpriteSheet />
      {screen === 'title' && (
        <TitleScreen
          profile={profile}
          onProfile={onProfile}
          savedRun={savedRun}
          interacted={interacted}
          onContinue={() => savedRun && startLevel(savedRun.levelId, savedRun)}
          onStart={() => setScreen('levels')}
          onDaily={startDaily}
          onQuiz={() => startQuiz(false)}
          onQuizDaily={() => startQuiz(true)}
          onMemory={() => startMemory(false)}
          onMemoryDaily={() => startMemory(true)}
          onDossier={() => startDossier(false)}
          onDossierDaily={() => startDossier(true)}
          onCase={() => setScreen('case')}
          onGallery={() => setScreen('gallery')}
          onJournal={() => setScreen('journal')}
          onReset={() => {
            resetAll();
            setProfile(defaultSave());
            setScreen('title');
          }}
        />
      )}
      {screen === 'levels' && <LevelSelect profile={profile} onBack={() => setScreen('title')} onPlay={(id) => startLevel(id)} />}
      {screen === 'gallery' && <Gallery profile={profile} onProfile={onProfile} onBack={() => setScreen('title')} />}
      {screen === 'quiz' && (
        <Quiz
          key={`quiz-${quizDailyKey ?? 'free'}-${attempt}`}
          profile={profile}
          onProfile={onProfile}
          onBack={() => setScreen('title')}
          dailyKey={quizDailyKey ?? undefined}
          dailySeed={quizDailySeed}
        />
      )}
      {screen === 'memory' && (
        <Memory
          key={`memory-${memoryDailyKey ?? 'free'}-${attempt}`}
          profile={profile}
          onProfile={onProfile}
          onBack={() => setScreen('title')}
          dailyKey={memoryDailyKey ?? undefined}
          dailySeed={memoryDailySeed}
          dailySizeId={memoryDailySizeId}
        />
      )}
      {screen === 'dossier' && (
        <Dossier
          key={(dossierDailyKey ?? 'free') + '-' + attempt}
          profile={profile}
          onProfile={onProfile}
          onBack={() => setScreen('title')}
          dailyKey={dossierDailyKey ?? undefined}
          dailySeed={dossierDailySeed}
        />
      )}
      {screen === 'case' && <CaseBoard profile={profile} onBack={() => setScreen('title')} />}
      {screen === 'admin' && <AdminAnalytics lang={lang} onBack={() => setScreen('title')} />}
      {screen === 'journal' && (
        <Journal
          profile={profile}
          onBack={() => setScreen('title')}
          onReplayDaily={(kind, key) => {
            if (kind === 'link') startDaily(key);
            else if (kind === 'quiz') startQuiz(true, key);
            else if (kind === 'memory') startMemory(true, key);
            else startDossier(true, key);
          }}
        />
      )}
      {showSplash && screen !== 'admin' && (
        <SplashIntro lang={lang} reduceMotion={reduce} onDone={() => setShowSplash(false)} />
      )}
      {screen === 'game' && (
        <Game
          key={(isDaily ? `daily-${dailyKey}` : String(levelId)) + '-' + attempt}
          levelId={levelId}
          resume={resume}
          profile={profile}
          onProfile={onProfile}
          onExit={() => setScreen(isDaily ? 'title' : 'levels')}
          onNext={(id) => startLevel(id)}
          onRetry={() => (isDaily ? startDaily(dailyKey ?? undefined) : startLevel(levelId))}
          dailyKey={dailyKey ?? undefined}
          dailyGrid={dailyGrid}
        />
      )}
      {loginToast && !showSplash && (
        <button type="button" className="login-ticket-toast" onClick={() => setLoginToast(null)} role="status">
          <span className="ticket-mark">{TICKET_SYMBOL}</span>
          <span>{tr.dailySignIn(loginToast.reward)}</span>
          <em>{tr.loginStreak(loginToast.streak)}</em>
        </button>
      )}
      <div className="app-bg" aria-hidden="true" />
      {fxOn && !reduce && <div className="fx-grain" style={{ backgroundImage: 'var(--grain)' }} />}
      <div className="fx-scan" />
      <div className="fx-vig" />
      {fxOn && !reduce && <div className="fx-flicker" />}
    </div>
  );
}
