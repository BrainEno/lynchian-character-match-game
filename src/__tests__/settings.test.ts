import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultSave, normalizeSave } from '../storage';

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');

describe('画面设置与样式契约', () => {
  it('默认值：扫描线关闭，安全区与降级动效按移动端优先', () => {
    const s = defaultSave().settings;
    expect(s.fxScanlines).toBe(false);
    expect(s.safeArea).toBe(true);
    expect(s.reduceMotion).toBe(false);
  });

  it('扫描线只在 .fx-on 时出现：默认关闭时 CSS 里确实隐藏', () => {
    expect(css).toMatch(/\.fx-scan:not\(\.fx-on\)\s*\{\s*display:\s*none/);
  });

  it('fx-off 会一并关掉颗粒与闪烁', () => {
    expect(css).toMatch(/\.app\.fx-off \.fx-grain/);
    expect(css).toMatch(/\.app\.fx-off \.fx-flicker/);
  });

  it('安全区适配：使用 env(safe-area-inset-*) 与 viewport-fit=cover', () => {
    expect(css).toMatch(/env\(safe-area-inset-top\)/);
    expect(css).toMatch(/env\(safe-area-inset-bottom\)/);
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    expect(html).toContain('viewport-fit=cover');
  });

  it('关闭安全区时内容铺满（.no-safe），但背景不受影响', () => {
    expect(css).toMatch(/\.no-safe \.screen\s*\{\s*padding:\s*0/);
  });

  it('系统「减弱动态效果」与手动开关都能停掉动画', () => {
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain('.app.reduce-motion');
    expect(css).toContain('.os-reduce');
  });

  it('iOS 触摸细节：去掉长按菜单、点击高亮与 300ms 延迟', () => {
    expect(css).toContain('-webkit-touch-callout: none');
    expect(css).toContain('-webkit-tap-highlight-color: transparent');
    expect(css).toContain('touch-action: manipulation');
  });

  it('旧存档合并设置时保留用户选择，新字段有默认值', () => {
    const s = normalizeSave({ settings: { cardSize: 90, fxScanlines: true, safeArea: false } });
    expect(s.settings.cardSize).toBe(90);
    expect(s.settings.fxScanlines).toBe(true);
    expect(s.settings.safeArea).toBe(false);
    expect(s.settings.reduceMotion).toBe(false);
    expect(s.settings.musicVol).toBe(defaultSave().settings.musicVol);
  });
});
