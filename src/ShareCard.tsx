import { useEffect, useRef, useState } from 'react';
import { drawShareCard, shareOrDownload, type ShareInfo } from './share';

/**
 * 战绩分享：预览 + 保存/分享。
 *
 * 画卡在客户端 Canvas 完成，不发任何请求；预览用的是同一张 dataURL，
 * 因此「看到的」和「存下来的」完全一致。
 */
export function ShareCard({ info, onClose }: { info: ShareInfo; onClose: () => void }) {
  const infoKey = `${info.kind}|${info.title}|${info.subtitle ?? ''}|${info.score ?? ''}|${info.stars ?? ''}|${info.date}|${(info.lines ?? []).join('|')}`;
  const [url, setUrl] = useState<string>(() => (typeof document === 'undefined' ? '' : drawShareCard(info)));
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'copied' | 'fail'>('idle');
  const lastRef = useRef(0);

  // 仅当卡片内容实际变化时重画，避免父组件重渲染触发无谓的 1080×1350 重绘
  useEffect(() => {
    const now = Date.now();
    if (now - lastRef.current > 200) lastRef.current = now;
    setUrl(drawShareCard(info));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [infoKey]);

  const copyFallback = (text: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('Copy failed');
  };

  const shareChallenge = async () => {
    if (!info.shareText) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: info.title, text: info.shareText });
        setState('done');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(info.shareText);
        setState('copied');
      } else {
        copyFallback(info.shareText);
        setState('copied');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      try {
        copyFallback(info.shareText);
        setState('copied');
      } catch {
        setState('fail');
      }
    }
    window.setTimeout(() => setState('idle'), 2200);
  };

  const go = async () => {
    if (!url || state === 'busy') return;
    setState('busy');
    const r = await shareOrDownload(url, info);
    setState(r === 'failed' ? 'fail' : 'done');
    window.setTimeout(() => setState('idle'), 2200);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel share-panel" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="关闭">
          ✕
        </button>
        <div className="eyebrow">SHARE · 战绩卡</div>
        <h2>这一局，值得留档</h2>
        <div className="share-preview">
          {url ? <img src={url} alt="战绩分享卡预览" /> : <div className="share-loading">正在冲印…</div>}
        </div>
        <div className="row">
          <button className="btn" onClick={onClose}>
            先不分享
          </button>
          {info.shareText && <button className="btn" onClick={shareChallenge}>分享挑战码</button>}
          <button className="btn primary" onClick={go} disabled={state === 'busy'}>
            {state === 'busy' ? '正在准备…' : state === 'copied' ? '已复制挑战码' : state === 'done' ? '已保存 / 已分享' : state === 'fail' ? '保存失败，可长按图片' : '保存 / 分享图片'}
          </button>
        </div>
        <p className="share-tip">手机上可以直接分享到相册、微信或 X；桌面端会下载成 PNG。</p>
      </div>
    </div>
  );
}
