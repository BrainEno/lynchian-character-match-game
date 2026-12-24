import { TRACKS } from './audio';
import { getLang, t } from './i18n';
import type { Save, Settings } from './storage';

interface Props {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  /** 当前实际卡片尺寸（游戏内传入），关闭自适应时用它避免尺寸跳变 */
  currentSize?: number;
}

export function SettingsPanel({ profile, onProfile, currentSize }: Props) {
  const s = profile.settings;
  const lang = getLang(s.lang);
  const tr = t(lang);
  const set = (patch: Partial<Settings>) => onProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  return (
    <div className="settings">
      <h4>{tr.langHead}</h4>
      <div className="line">
        <span>
          {tr.langLabel}
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            {tr.langSub}
          </small>
        </span>
        <div className="lang-toggle" role="group" aria-label={tr.langLabel}>
          <button
            type="button"
            className={'btn sm' + (lang === 'zh' ? ' on' : '')}
            onClick={() => set({ lang: 'zh' })}
          >
            中文
          </button>
          <button
            type="button"
            className={'btn sm' + (lang === 'en' ? ' on' : '')}
            onClick={() => set({ lang: 'en' })}
          >
            English
          </button>
        </div>
      </div>
      <h4>{tr.cardSizeHead}</h4>
      <div className="line">
        <span>{tr.cardSizeLabel(s.auto, s.cardSize)}</span>
        <input
          type="range"
          min={24}
          max={110}
          value={s.cardSize}
          onChange={(e) => set({ cardSize: +e.target.value, auto: false })}
        />
      </div>
      <div className="line">
        <span>{tr.autoFit}</span>
        <button
          className={'btn sm'}
          onClick={() => set({ auto: !s.auto, ...(s.auto && currentSize ? { cardSize: currentSize } : {}) })}
        >
          {s.auto ? tr.on : tr.off}
        </button>
      </div>
      <h4>{tr.visualHead}</h4>
      <div className="line">
        <span>
          {tr.scanlines}
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            {tr.scanlinesSub}
          </small>
        </span>
        <button className={'btn sm' + (s.fxScanlines ? ' on' : '')} onClick={() => set({ fxScanlines: !s.fxScanlines })}>
          {s.fxScanlines ? tr.on : tr.off}
        </button>
      </div>
      <div className="line">
        <span>
          {tr.safeArea}
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            {tr.safeAreaSub}
          </small>
        </span>
        <button className={'btn sm' + (s.safeArea !== false ? ' on' : '')} onClick={() => set({ safeArea: s.safeArea === false })}>
          {s.safeArea !== false ? tr.on : tr.off}
        </button>
      </div>
      <div className="line">
        <span>
          {tr.reduceMotion}
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            {tr.reduceMotionSub}
          </small>
        </span>
        <button className={'btn sm' + (s.reduceMotion ? ' on' : '')} onClick={() => set({ reduceMotion: !s.reduceMotion })}>
          {s.reduceMotion ? tr.on : tr.off}
        </button>
      </div>
      <h4>{tr.musicHead}</h4>
      <div className="line">
        <span>{tr.bgMusic}</span>
        <button className="btn sm" onClick={() => set({ music: !s.music })}>
          {s.music ? tr.musicOn : tr.musicOff}
        </button>
      </div>
      <div className="tracks">
        {TRACKS.map((trk, i) => (
          <button key={i} className={'trk' + (s.track === i ? ' on' : '')} onClick={() => set({ track: i, music: true })}>
            {trk.name}
            <small>{trk.sub}</small>
          </button>
        ))}
      </div>
      <div className="line">
        <span>{tr.musicVol}</span>
        <input type="range" min={0} max={1} step={0.02} value={s.musicVol} onChange={(e) => set({ musicVol: +e.target.value })} />
      </div>
      <div className="line">
        <span>{tr.sfxVol}</span>
        <input type="range" min={0} max={1} step={0.02} value={s.sfxVol} onChange={(e) => set({ sfxVol: +e.target.value })} />
      </div>
    </div>
  );
}
