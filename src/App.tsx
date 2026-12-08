import { useCallback, useEffect, useMemo, useState } from 'react';
import Game from './Game.tsx';
import { Gallery, LevelSelect, TitleScreen } from './Screens';
import { SpriteSheet } from './art/Sprite';
import { audio } from './audio';
import { loadRun, loadSave, resetAll, writeRun, writeSave, defaultSave, type Save } from './storage';
import type { Run } from './game';

type Screen = 'title' | 'levels' | 'game' | 'gallery';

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
  const [screen, setScreen] = useState<Screen>('title');
  const [levelId, setLevelId] = useState(1);
  const [resume, setResume] = useState<Run | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const grain = useMemo(() => makeGrain(), []);

  const onProfile = useCallback((f: (p: Save) => Save) => setProfile((p) => f(p)), []);

  // 自动存档
  useEffect(() => {
    writeSave(profile);
  }, [profile]);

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
    setAttempt((a) => a + 1);
    setScreen('game');
  };

  return (
    <div className="app" style={{ ['--grain' as string]: grain }}>
      <SpriteSheet />
      {screen === 'title' && (
        <TitleScreen
          profile={profile}
          onProfile={onProfile}
          savedRun={savedRun}
          interacted={interacted}
          onContinue={() => savedRun && startLevel(savedRun.levelId, savedRun)}
          onStart={() => setScreen('levels')}
          onGallery={() => setScreen('gallery')}
          onReset={() => {
            resetAll();
            setProfile(defaultSave());
            setScreen('title');
          }}
        />
      )}
      {screen === 'levels' && <LevelSelect profile={profile} onBack={() => setScreen('title')} onPlay={(id) => startLevel(id)} />}
      {screen === 'gallery' && <Gallery profile={profile} onBack={() => setScreen('title')} />}
      {screen === 'game' && (
        <Game
          key={levelId + '-' + attempt}
          levelId={levelId}
          resume={resume}
          profile={profile}
          onProfile={onProfile}
          onExit={() => setScreen('levels')}
          onNext={(id) => startLevel(id)}
          onRetry={() => startLevel(levelId)}
        />
      )}
      <div className="fx-grain" style={{ backgroundImage: 'var(--grain)' }} />
      <div className="fx-scan" />
      <div className="fx-vig" />
      <div className="fx-flicker" />
    </div>
  );
}
