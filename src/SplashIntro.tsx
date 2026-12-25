import { useEffect, useState } from 'react';
import { t, type Lang } from './i18n';

interface Props {
  lang: Lang;
  reduceMotion?: boolean;
  onDone: () => void;
}

/**
 * 红房间开场动画：
 * 闭幕（标题与呼吸灯微标）→ 红幕向两侧拉开并露出黑白人字纹地板 → 渐隐进入主菜单。
 * 任意点击 / 按键可立即跳过。
 */
export function SplashIntro({ lang, reduceMotion, onDone }: Props) {
  const tr = t(lang);
  const [stage, setStage] = useState<'enter' | 'open' | 'exit'>(() => (reduceMotion ? 'exit' : 'enter'));

  useEffect(() => {
    if (reduceMotion) {
      const doneTimer = window.setTimeout(onDone, 180);
      return () => clearTimeout(doneTimer);
    }
    const openTimer = window.setTimeout(() => setStage('open'), 780);
    const exitTimer = window.setTimeout(() => setStage('exit'), 1620);
    const doneTimer = window.setTimeout(onDone, 2120);
    return () => {
      clearTimeout(openTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [reduceMotion, onDone]);

  return (
    <div
      className={`splash-intro stage-${stage}`}
      role="button"
      tabIndex={0}
      aria-label={lang === 'en' ? 'Skip intro' : '跳过开场动画'}
      onClick={onDone}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') onDone();
      }}
    >
      <div className="splash-chev" aria-hidden="true" />
      <div className="splash-curtain splash-curtain-l" aria-hidden="true" />
      <div className="splash-curtain splash-curtain-r" aria-hidden="true" />
      <div className="splash-vignette" aria-hidden="true" />
      <div className="splash-center">
        <div className="splash-emblem" aria-hidden="true">
          <span className="splash-ring" />
          <span className="splash-diamond">◆</span>
        </div>
        <div className="splash-eyebrow">THE BLACK LODGE ARCHIVE</div>
        <div className="splash-title">{tr.title}</div>
        <div className="splash-en">{tr.titleEn}</div>
        <div className="splash-bar" aria-hidden="true">
          <i />
        </div>
        <div className="splash-skip">{lang === 'en' ? 'TAP TO ENTER' : '轻触跳过'}</div>
      </div>
    </div>
  );
}
