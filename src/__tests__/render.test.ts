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
import { AuditGallery } from '../AuditGallery';
import { defaultSave } from '../storage';
import { LEVELS } from '../levels';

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
    expect(levels).toContain('50'); // 第 50 关的卡片存在
    expect(levels).toContain('180'); // 星星总数 = 60 关 × 3
    expect(renderToString(h(Gallery, { profile: p, onBack: noop }))).toContain('收藏');
    expect(renderToString(h(Journal, { profile: p, onBack: noop, onReplayDaily: noop }))).toContain('梦境日志');
    expect(renderToString(h(HowTo, { onClose: noop }))).toContain('玩法说明');
    expect(renderToString(h(SaveTools, { profile: p, onImport: noop }))).toContain('导出存档');
  });

  it('角色考据审阅页：四组编号的新旧对照全部渲染', () => {
    const html = renderToString(h(AuditGallery, { onBack: noop }));
    expect(html).toContain('角色形象考据');
    expect(html).toContain('修改前');
    expect(html).toContain('修改后（待审）');
    for (const name of ['独臂人', '伐木工', '实验体', '莎拉·帕尔默', '奥黛丽·霍恩', '菲得·劳萨', '戴安', '巨人', '妮基', '约翰·梅里克', '邪恶女巫', '本']) {
      expect(html).toContain(name);
    }
    for (const no of ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3', 'D1']) expect(html).toContain(no);
    expect(html).toContain('A 组 · 严重不符');
    expect(html).toContain('B 组 · 中度不符');
    expect(html).toContain('C 组 · 轻度不符');
    expect(html).toContain('D 组 · 能继续改进');
  });

  it('关卡选择在解锁全部关卡后列出 60 关，新形状标签齐全', () => {
    const all = defaultSave();
    all.unlocked = LEVELS.length;
    const html = renderToString(h(LevelSelect, { profile: all, onBack: noop, onPlay: noop }));
    for (const l of LEVELS) expect(html).toContain(l.zh);
    for (const tag of ['双翼', '金字塔', '拱门', '回旋', '幕帘', '红房间低语']) expect(html).toContain(tag);
    expect(html).toContain('180'); // 星星总数 = 60 关 × 3
  });
});
