import { describe, expect, it } from 'vitest';
import {
  addRecent,
  defaultSave,
  exportSaveText,
  importSaveText,
  MAX_RECENT,
  normalizeRecent,
} from '../storage';
import { calendarMonth, perfectDays, perfectStreak, emptyDaily } from '../progress';
import { nextKey, shiftMonth } from '../daily';

describe('战绩记录', () => {
  it('同一玩法同一天同标题只保留更高分', () => {
    let s = defaultSave();
    s = addRecent(s, { kind: 'quiz', title: '经典 · 8 / 10 题', score: 800, lines: [], date: '2026-12-12' });
    s = addRecent(s, { kind: 'quiz', title: '经典 · 8 / 10 题', score: 500, lines: [], date: '2026-12-12' });
    expect(s.recent).toHaveLength(1);
    expect(s.recent[0].score).toBe(800);
    s = addRecent(s, { kind: 'quiz', title: '经典 · 8 / 10 题', score: 900, lines: [], date: '2026-12-12' });
    expect(s.recent[0].score).toBe(900);
  });

  it('最多只保留 MAX_RECENT 条，新的在前', () => {
    let s = defaultSave();
    for (let i = 0; i < MAX_RECENT + 6; i++) {
      s = addRecent(s, { kind: 'dossier', title: `案卷 ${i}`, score: i, lines: [], date: '2026-12-12' });
    }
    expect(s.recent.length).toBe(MAX_RECENT);
  });

  it('坏数据被过滤，不会污染存档', () => {
    expect(normalizeRecent('nope')).toEqual([]);
    expect(normalizeRecent([{ kind: 'nope', title: 'x' }, { kind: 'quiz', title: '' }, null])).toEqual([]);
    const ok = normalizeRecent([{ kind: 'quiz', title: '好', score: -5, stars: 9, lines: ['a', 1], date: 'bad', at: 3 }]);
    expect(ok).toHaveLength(1);
    expect(ok[0]).toMatchObject({ score: 0, stars: 3, lines: ['a'], date: '' });
  });
});

describe('存档导入导出', () => {
  const sample = () => {
    const s = defaultSave();
    s.unlocked = 8;
    s.stars = { 1: 3, 2: 2 };
    s.seen = { cooper: 3, laura: 1 };
    s.progress.levels = { 1: { attempts: 2, clears: 1, bestStars: 3, bestScore: 4200, bestCombo: 9, bestTimeLeft: 30 } };
    s.progress.daily.cleared = ['2026-12-10', '2026-12-11'];
    return addRecent(s, { kind: 'link', title: '第 1 关', score: 4200, stars: 3, lines: [], date: '2026-12-11' });
  };

  it('导出的文本能原样导入，保留进度与战绩', () => {
    const s = sample();
    const r = importSaveText(exportSaveText(s));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // 旧的星级记录会补出第 2 关的近似进度，因此是 2 关而非 1 关
    expect(r.summary).toMatchObject({ levels: 2, seen: 2, daily: 2, recent: 1 });
    expect(r.save.unlocked).toBe(8);
    expect(r.save.stars).toEqual(s.stars);
    expect(r.save.progress.levels[1].bestScore).toBe(4200);
    expect(r.save.recent[0].title).toBe('第 1 关');
  });

  it('也接受裸存档（没有包装对象）', () => {
    const r = importSaveText(JSON.stringify(sample()));
    expect(r.ok).toBe(true);
  });

  it('非法 JSON / 空存档被拒绝，不会覆盖进度', () => {
    expect(importSaveText('{oops').ok).toBe(false);
    expect(importSaveText('null').ok).toBe(false);
    const empty = importSaveText(JSON.stringify({ save: { v: 3 } }));
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.reason).toContain('空');
  });

  it('导入后 normalizeSave 会把版本补到 3', () => {
    const r = importSaveText(JSON.stringify({ v: 1, seen: { cooper: 1 } }));
    expect(r.ok && r.save.v).toBe(3);
  });
});

describe('每日日历', () => {
  const mk = () => {
    const d = emptyDaily();
    d.cleared = ['2026-12-01', '2026-12-02', '2026-12-03'];
    d.quizCleared = ['2026-12-01', '2026-12-02'];
    d.memoryCleared = ['2026-12-01'];
    d.dossierCleared = ['2026-12-01', '2026-12-03'];
    return d;
  };

  it('周一开头：2026-12-01 是周二，第一行只有一个补位', () => {
    const cells = calendarMonth(mk(), '2026-12', '2026-12-12');
    expect(cells.slice(0, 3).map((c) => c.date)).toEqual(['', '2026-12-01', '2026-12-02']);
  });

  it('月首正好是周日时排在周一开头网格的最后一格，不会错位', () => {
    const cells = calendarMonth(mk(), '2026-03', '2026-03-01');
    expect(cells.slice(0, 7).map((c) => c.date)).toEqual(['', '', '', '', '', '', '2026-03-01']);
    expect(cells[6].today).toBe(true);
  });

  it('网格按周补齐，且长度是 7 的倍数', () => {
    const cells = calendarMonth(mk(), '2026-12', '2026-12-12');
    expect(cells.length % 7).toBe(0);
    expect(cells.filter((c) => c.date).length).toBe(31);
    expect(cells.find((c) => c.today)?.date).toBe('2026-12-12');
  });

  it('每天标记出完成的玩法与「四重梦境」', () => {
    const cells = calendarMonth(mk(), '2026-12', '2026-12-12');
    const d1 = cells.find((c) => c.date === '2026-12-01')!;
    expect(d1.done).toEqual(['link', 'quiz', 'memory', 'dossier']);
    expect(d1.perfect).toBe(true);
    const d3 = cells.find((c) => c.date === '2026-12-03')!;
    expect(d3.done).toEqual(['link', 'dossier']);
    expect(d3.perfect).toBe(false);
  });

  it('非法月份返回空数组（UI 不会崩）', () => {
    expect(calendarMonth(mk(), '2026-13', '2026-12-12')).toEqual([]);
    expect(calendarMonth(mk(), 'nope', '2026-12-12')).toEqual([]);
  });

  it('全清天数与连续全清从今天/昨天开始算', () => {
    const d = emptyDaily();
    for (const k of ['2026-12-10', '2026-12-11', '2026-12-12']) {
      d.cleared.push(k);
      d.quizCleared!.push(k);
      d.memoryCleared!.push(k);
      d.dossierCleared!.push(k);
    }
    expect(perfectDays(d, '2026-12')).toBe(3);
    expect(perfectStreak(d, '2026-12-12')).toBe(3);
    // 今天还没全清，从昨天往前算
    expect(perfectStreak(d, '2026-12-13')).toBe(3);
  });

  it('日期工具：下一天与月份平移跨年正确', () => {
    expect(nextKey('2026-12-31')).toBe('2027-01-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });
});
