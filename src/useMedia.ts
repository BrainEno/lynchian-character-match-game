import { useEffect, useState } from 'react';

/**
 * 订阅一条 CSS 媒体查询的匹配结果（例如 `(hover: none)` 判断是否为触屏主导的设备）。
 * 窗口尺寸、设备旋转、外接鼠标等变化时会自动更新。
 */
export function useMedia(query: string): boolean {
  const read = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(read);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}
