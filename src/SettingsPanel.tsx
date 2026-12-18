import { TRACKS } from './audio';
import type { Save, Settings } from './storage';

interface Props {
  profile: Save;
  onProfile: (f: (p: Save) => Save) => void;
  /** 当前实际卡片尺寸（游戏内传入），关闭自适应时用它避免尺寸跳变 */
  currentSize?: number;
  /** 当前窗口刚好放得下的最大卡片尺寸（游戏内传入）；滑杆不超过它，避免棋盘溢出需要滚动 */
  maxSize?: number;
}

export function SettingsPanel({ profile, onProfile, currentSize, maxSize }: Props) {
  const s = profile.settings;
  const set = (patch: Partial<Settings>) => onProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  // 手动尺寸可能大于当前窗口的容纳上限（换了更小的窗口）：显示与滑杆都以实际生效值为准
  const shown = Math.min(s.cardSize, maxSize ?? 110);
  return (
    <div className="settings">
      <h4>卡片 · CARD SIZE</h4>
      <div className="line">
        <span>大小 {s.auto ? '（自适应）' : shown + 'px'}</span>
        <input
          type="range"
          min={24}
          max={maxSize ?? 110}
          value={shown}
          onChange={(e) => set({ cardSize: +e.target.value, auto: false })}
        />
      </div>
      <div className="line">
        <span>自动适配屏幕</span>
        <button
          className={'btn sm'}
          onClick={() => set({ auto: !s.auto, ...(s.auto && currentSize ? { cardSize: currentSize } : {}) })}
        >
          {s.auto ? '已开启' : '已关闭'}
        </button>
      </div>
      <h4>画面 · VISUAL</h4>
      <div className="line">
        <span>
          电视滤镜
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            扫描线与胶片颗粒。关闭后画面更干净、更省电
          </small>
        </span>
        <button className={'btn sm' + (s.fxScanlines ? ' on' : '')} onClick={() => set({ fxScanlines: !s.fxScanlines })}>
          {s.fxScanlines ? '已开启' : '已关闭'}
        </button>
      </div>
      <div className="line">
        <span>
          屏幕安全区
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            避开 iPhone 刘海、灵动岛与底部小白条
          </small>
        </span>
        <button className={'btn sm' + (s.safeArea !== false ? ' on' : '')} onClick={() => set({ safeArea: s.safeArea === false })}>
          {s.safeArea !== false ? '已开启' : '已关闭'}
        </button>
      </div>
      <div className="line">
        <span>
          降低动态效果
          <small style={{ display: 'block', opacity: 0.55, fontSize: '.68rem', letterSpacing: '.04em' }}>
            关闭漂浮与闪烁动画，避免晕动
          </small>
        </span>
        <button className={'btn sm' + (s.reduceMotion ? ' on' : '')} onClick={() => set({ reduceMotion: !s.reduceMotion })}>
          {s.reduceMotion ? '已开启' : '已关闭'}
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
