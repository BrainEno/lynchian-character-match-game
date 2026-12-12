import { describe, expect, it } from 'vitest';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Dossier } from '../Dossier';
import { Memory } from '../Memory';
import { Quiz } from '../Quiz';
import { CaseBoard } from '../CaseBoard';
import { Gallery, LevelSelect, TitleScreen } from '../Screens';
import { Journal } from '../Journal';
import { HowTo } from '../HowTo';
import { SaveTools } from '../SaveTools';
import { defaultSave } from '../storage';

const noop = () => {};
const p = defaultSave();

describe('smoke render（服务端渲染，验证组件树不会抛错）', () => {
  it('主菜单：四种玩法入口与每日行都在', () => {
    const html = renderToString(
      h(TitleScreen, {
        profile: p, onProfile: noop, savedRun: null, interacted: false,
        onContinue: noop, onStart: noop, onDaily: noop, onQuiz: noop, onQuizDaily: noop,
        onMemory: noop, onMemoryDaily: noop, onDossier: noop, onDossierDaily: noop,
        onCase: noop, onGallery: noop, onJournal: noop, onReset: noop,
      }),
    );
    expect(html).toContain('一桩命案');
    expect(html).toContain('shelf-card');
    expect(html).toContain('今日');
  });

  it('一桩命案：介绍页有标题与两个模式', () => {
    const html = renderToString(h(Dossier, { profile: p, onProfile: noop, onBack: noop }));
    expect(html).toContain('三条证据');
    expect(html).toContain('长夜马拉松');
  });

  it('翻牌 / 指认 / 案件总览 / 关卡 / 收藏馆都能渲染', () => {
    expect(renderToString(h(Memory, { profile: p, onProfile: noop, onBack: noop }))).toContain('红房间翻牌');
    expect(renderToString(h(Quiz, { profile: p, onProfile: noop, onBack: noop }))).toContain('静默俱乐部');
    expect(renderToString(h(CaseBoard, { profile: p, onBack: noop }))).toContain('一桩命案');
    const levels = renderToString(h(LevelSelect, { profile: p, onBack: noop, onPlay: noop }));
    expect(levels).toContain('选择关卡');
    expect(levels).toContain('40'); // 第 40 关的卡片存在
    expect(levels).toContain('120'); // 星星总数 = 40 关 × 3
    expect(renderToString(h(Gallery, { profile: p, onBack: noop }))).toContain('收藏');
    expect(renderToString(h(Journal, { profile: p, onBack: noop }))).toContain('梦境日志');
    expect(renderToString(h(HowTo, { onClose: noop }))).toContain('玩法说明');
    expect(renderToString(h(SaveTools, { profile: p, onImport: noop }))).toContain('导出存档');
  });
});
