import { TRACKS } from './audio';
import type { Save, Settings } from './storage';

interface Props {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
}

export function SettingsPanel({ profile, onProfile }: Props) {
  const s = profile.settings;
  const set = (patch: Partial<Settings>) => onProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  return (
    <div className="settings">
      <h4>卡片 · CARD SIZE</h4>
      <div className="line">
        <span>大小 {s.auto ? '（自适应）' : s.cardSize + 'px'}</span>
        <input
          type="range"
          min={30}
          max={120}
          value={s.cardSize}
          onChange={(e) => set({ cardSize: +e.target.value, auto: false })}
        />
      </div>
      <div className="line">
        <span>自动适配屏幕</span>
        <button className={'btn sm'} onClick={() => set({ auto: !s.auto })}>
          {s.auto ? '已开启' : '已关闭'}
        </button>
      </div>
      <h4>配乐 · MUSIC</h4>
      <div className="line">
        <span>背景音乐</span>
        <button className="btn sm" onClick={() => set({ music: !s.music })}>
          {s.music ? '♪ 播放中' : '静音'}
        </button>
      </div>
      <div className="tracks">
        {TRACKS.map((t, i) => (
          <button key={i} className={'trk' + (s.track === i ? ' on' : '')} onClick={() => set({ track: i, music: true })}>
            {t.name}
            <small>{t.sub}</small>
          </button>
        ))}
      </div>
      <div className="line">
        <span>音乐音量</span>
        <input type="range" min={0} max={1} step={0.02} value={s.musicVol} onChange={(e) => set({ musicVol: +e.target.value })} />
      </div>
      <div className="line">
        <span>音效音量</span>
        <input type="range" min={0} max={1} step={0.02} value={s.sfxVol} onChange={(e) => set({ sfxVol: +e.target.value })} />
      </div>
    </div>
  );
}
