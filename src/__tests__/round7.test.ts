import { describe, expect, it } from 'vitest';
import { CHARACTERS, CHAR_MAP } from '../data/characters';
import { CHAPTERS, LEVELS, type Level } from '../levels';
import { buildGrid, buildGridWithOrder, countTiles, layout, type Grid, type Run } from '../game';
import { mechanics } from '../Game.tsx';
import { seededRand } from '../rng';
import { dailyPlan } from '../daily';
import { buildRound, makeClue, shouldFinishRound, workTitles } from '../dossier/logic';
import {
  applyMemoryResult,
  applyMemoryStart,
  applyQuizResult,
  applyResult,
  emptyProgress,
  normalizeProgress,
  quizBest,
  longestPerfectRun,
  emptyDaily,
} from '../progress';
import { defaultSave, importSaveText, normalizeSave, sanitizeRun } from '../storage';

describe('每日挑战与主线进度隔离', () => {
  it('每日连连看通关只更新每日记录，不写进主线关卡记录', () => {
    const p = applyResult(emptyProgress(), {
      levelId: 33,
      won: true,
      stars: 3,
      score: 9000,
      maxCombo: 8,
      timeLeft: 40,
      date: '2026-12-14',
      daily: true,
    });
    expect(p.levels[33]).toBeUndefined();
    expect(p.daily.last).toBe('2026-12-14');
    expect(p.daily.cleared).toEqual(['2026-12-14']);
  });

  it('每日挑战失败不改动任何进度', () => {
    const base = emptyProgress();
    const p = applyResult(base, {
      levelId: 3,
      won: false,
      stars: 0,
      score: 0,
      maxCombo: 4,
      timeLeft: 0,
      date: '2026-12-14',
      daily: true,
    });
    expect(p).toBe(base);
  });

  it('每日挑战只用最初 40 关抽题：追加关卡不会改变历史日期的每日关卡', () => {
    for (const k of ['2026-12-09', '2027-01-01', '2027-06-15', '2028-02-29']) {
      expect(dailyPlan(k).levelId).toBeLessThanOrEqual(40);
    }
  });
});

describe('档案指认的分模式最高分', () => {
  it('每个模式单独记最高分，全局最高分仍然保留', () => {
    let p = applyQuizResult(emptyProgress(), { score: 800, streak: 5, rounds: 12, correct: 8, mode: 'silent' });
    p = applyQuizResult(p, { score: 1500, streak: 9, rounds: 10, correct: 10, mode: 'classic' });
    p = applyQuizResult(p, { score: 600, streak: 2, rounds: 12, correct: 6, mode: 'silent' });
    expect(p.quiz.bestScore).toBe(1500);
    expect(quizBest(p.quiz, 'silent')).toBe(800);
    expect(quizBest(p.quiz, 'classic')).toBe(1500);
    expect(quizBest(p.quiz, 'flash')).toBe(0);
  });

  it('旧存档没有分模式记录时回落到全局最高分，已获得成就不消失', () => {
    const p = normalizeProgress({ quiz: { bestScore: 900, bestStreak: 4, rounds: 10, correct: 9 } });
    expect(quizBest(p.quiz, 'silent')).toBe(900);
    expect(quizBest(p.quiz, 'classic')).toBe(900);
  });

  it('坏的分模式数据被过滤，不影响校验', () => {
    const p = normalizeProgress({ quiz: { bestScore: 100, bestByMode: { silent: 500, bad: -1, worse: 'x', empty: 0 } } });
    expect(p.quiz.bestByMode).toEqual({ silent: 500 });
  });
});

describe('红房间翻牌的局数统计', () => {
  it('开局就计一局，中途放弃也算；结算不再重复累加', () => {
    let p = emptyProgress();
    p = applyMemoryStart(p);
    p = applyMemoryStart(p);
    expect(p.memory.games).toBe(2);
    p = applyMemoryResult(p, { size: '4x4', won: true, moves: 12, seconds: 30, stars: 3 });
    expect(p.memory).toMatchObject({ games: 2, wins: 1 });
    expect(p.memory.best['4x4']).toEqual({ moves: 12, seconds: 30, stars: 3 });
  });

  it('没有 memory 字段的旧存档也能开局计数', () => {
    const p = { ...emptyProgress(), memory: undefined } as unknown as ReturnType<typeof emptyProgress>;
    expect(applyMemoryStart(p).memory.games).toBe(1);
  });
});

describe('未完成对局的校验（sanitizeRun）', () => {
  const mkRun = (l: Level = LEVELS[0]): Run => ({
    levelId: l.id,
    grid: buildGrid(l, seededRand(7)),
    timeLeft: 42,
    totalTime: 66,
    score: 1200,
    combo: 2,
    maxCombo: 4,
    hints: 3,
    shuffles: 1,
    coffee: 0,
    pairsDone: 1,
    pairsTotal: layout(l).tiles.length / 2,
    mistakes: 1,
    found: [],
    carried: { hints: 1, shuffles: 0, coffee: 0 },
  });

  it('合法存档原样通过，派生字段按棋盘重算', () => {
    const r = mkRun();
    const s = sanitizeRun(JSON.parse(JSON.stringify(r)));
    expect(s).not.toBeNull();
    expect(s!.levelId).toBe(r.levelId);
    expect(countTiles(s!.grid)).toBe(countTiles(r.grid));
    expect(s!.pairsTotal).toBe(r.pairsTotal);
  });

  it('尺寸不符、关卡不存在、坏格子、未知角色、奇数张牌、时间为 0 都被拒绝', () => {
    const good = mkRun();
    expect(sanitizeRun(null)).toBeNull();
    expect(sanitizeRun({ ...good, levelId: 999 })).toBeNull();
    expect(sanitizeRun({ ...good, grid: good.grid.slice(1) })).toBeNull();
    const badCell: Grid = good.grid.map((row) => row.slice());
    const first = badCell.flat().find((c) => c && !c.wall)!;
    badCell[good.grid.findIndex((r) => r.includes(first))][good.grid.find((r) => r.includes(first))!.indexOf(first)] = {
      ...first,
      t: 'no-such-character',
    };
    expect(sanitizeRun({ ...good, grid: badCell })).toBeNull();
    const odd: Grid = good.grid.map((row) => row.slice());
    const pos = good.grid.flatMap((row, r) => row.map((c, cc) => (c && !c.wall ? ([r, cc] as const) : null))).filter(Boolean)[0]!;
    odd[pos[0]][pos[1]] = null;
    expect(sanitizeRun({ ...good, grid: odd })).toBeNull();
    expect(sanitizeRun({ ...good, timeLeft: 0 })).toBeNull();
  });

  it('重复的牌 id 被拒绝', () => {
    const good = mkRun();
    const g: Grid = good.grid.map((row) => row.slice());
    const tiles = g.flatMap((row, r) => row.map((c, cc) => (c && !c.wall ? ([r, cc, c] as const) : null))).filter(Boolean);
    const [, , t1] = tiles[0]!;
    const [r2, c2] = tiles[1]!;
    g[r2][c2] = { ...t1 };
    expect(sanitizeRun({ ...good, grid: g })).toBeNull();
  });
});

describe('存档字段的清洗', () => {
  it('类型不对的设置、星级、收录、结转库都被清洗成合法值', () => {
    const s = normalizeSave({
      v: 1,
      unlocked: 99999,
      stars: { 1: 9, 2: 'x', bad: 3, 0: 2, 3: 0 },
      best: { 1: -5, 2: 3200.8, 0: 5 },
      seen: { cooper: -2, laura: 3, '': 4, ghost: 1 },
      plays: -9,
      settings: { cardSize: 9999, music: 'yes', track: 999, musicVol: 5, fxScanlines: 'no' },
      bank: { hints: 99, shuffles: -1, coffee: 'x' },
    });
    expect(s.unlocked).toBe(LEVELS.length);
    expect(s.stars).toEqual({ 1: 3 });
    expect(s.best).toEqual({ 2: 3200 });
    expect(s.seen).toEqual({ laura: 3, ghost: 1 });
    expect(s.plays).toBe(0);
    expect(s.settings.cardSize).toBe(110);
    expect(s.settings.music).toBe(true);
    expect(s.settings.track).toBe(3);
    expect(s.settings.musicVol).toBe(1);
    expect(s.settings.fxScanlines).toBe(false);
    expect(s.bank).toEqual({ hints: 9, shuffles: 0, coffee: 0 });
  });

  it('每日记录去重、排序、过滤非法日期', () => {
    const p = normalizeProgress({
      daily: {
        last: '2026-12-10',
        cleared: ['2026-12-11', '2026-12-09', '2026-12-11', 'nope', '2026-02-30'],
        quizCleared: [],
        memoryCleared: ['2026-12-09', '2026-12-09'],
        dossierCleared: 'not-array',
      },
    });
    expect(p.daily.cleared).toEqual(['2026-12-09', '2026-12-11']);
    expect(p.daily.memoryCleared).toEqual(['2026-12-09']);
    expect(p.daily.dossierCleared).toEqual([]);
    expect(p.daily.last).toBe('2026-12-10');
  });

  it('只玩过指认、还没有关卡记录的存档能被导入（不再被误判为空）', () => {
    const s = defaultSave();
    s.progress.quiz = { bestScore: 800, bestStreak: 5, rounds: 12, correct: 8, bestByMode: { silent: 800 } };
    const r = importSaveText(JSON.stringify(s));
    expect(r.ok).toBe(true);
    const trulyEmpty = importSaveText(JSON.stringify(defaultSave()));
    expect(trulyEmpty.ok).toBe(false);
  });
});

describe('一桩命案：线索必须唯一锁定答案', () => {
  const chars = (ids: string[]) => ids.map((id) => CHAR_MAP[id]);

  it('作品线索：答案必须拥有另外两张卡没有的作品名', () => {
    const merrick = CHAR_MAP.merrick;
    const treves = CHAR_MAP.treves;
    const bytes = CHAR_MAP.bytes;
    // 同属《象人》：三张卡作品相同 → 不能出「出处」题
    expect(makeClue('work', merrick, [treves, bytes])).toBeNull();
    // 「双峰 / 双峰：回归」跨两部作品，可以和只属于《双峰》的人区分
    const cooper = CHAR_MAP.cooper;
    expect(workTitles(cooper)).toEqual(['双峰', '双峰：回归']);
    const clue = makeClue('work', cooper, [CHAR_MAP.audrey, CHAR_MAP.bob]);
    expect(clue?.prompt).toContain('双峰：回归');
  });

  it('现场线索：同现场有别人时不出', () => {
    expect(makeClue('scene', CHAR_MAP.cooper, [CHAR_MAP.loglady, CHAR_MAP.sarah])).toBeNull();
    const md = makeClue('scene', CHAR_MAP.cowboy, [CHAR_MAP.betty, CHAR_MAP.rita]);
    expect(md?.prompt).toContain('荒漠');
  });

  it('连续 400 轮：三条线索对答案都唯一成立', () => {
    const rand = seededRand(20261214);
    const used = new Set<string>();
    const kinds = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const r = buildRound(rand, used);
      expect(r).not.toBeNull();
      if (!r) break;
      const all = chars(r.clues);
      const ans = CHAR_MAP[r.answer];
      expect(r.clues).toContain(r.answer);
      kinds.add(r.kind);
      const others = all.filter((c) => c.id !== ans.id);
      if (r.kind === 'line') {
        const snip = /「(.+?)」/.exec(r.prompt)![1].replace(/…$/, '');
        expect(ans.line).toContain(snip);
        for (const o of others) expect(o.line.includes(snip), `${ans.id} vs ${o.id}`).toBe(false);
      } else if (r.kind === 'work') {
        const title = /《(.+?)》/.exec(r.prompt)![1];
        expect(workTitles(ans)).toContain(title);
        for (const o of others) expect(workTitles(o)).not.toContain(title);
      } else {
        for (const o of others) expect(o.scene).not.toBe(ans.scene);
      }
    }
    // 三种线索都会出现（作品线索不会再因为「同作品」而被天然屏蔽）
    expect(kinds.has('line')).toBe(true);
    expect(kinds.has('work')).toBe(true);
    expect(kinds.has('scene')).toBe(true);
  });

  it('角色资料本身没有重复台词，每张卡都能出摘录题', () => {
    const lines = new Set(CHARACTERS.map((c) => c.line));
    expect(lines.size).toBe(CHARACTERS.length);
  });
});

describe('新棋盘形状与关卡（第 41–50 关）', () => {
  it('四种新形状（双翼 / 金字塔 / 拱门 / 回旋）都在关卡里出现，且牌数为偶数', () => {
    for (const shape of ['wings', 'pyramid', 'arch', 'spiral'] as const) {
      const ls = LEVELS.filter((l) => l.shape === shape);
      expect(ls.length, shape).toBeGreaterThan(0);
      for (const l of ls) {
        const ly = layout(l);
        expect(ly.tiles.length % 2, `第 ${l.id} 关`).toBe(0);
        expect(ly.tiles.length, `第 ${l.id} 关`).toBeGreaterThan(40);
      }
    }
  });

  it('双翼 / 金字塔 / 拱门左右对称（回旋本来就是一条不对称的螺旋）', () => {
    for (const l of LEVELS.filter((x) => x.id >= 41 && x.shape !== 'spiral')) {
      const { tiles } = layout(l);
      const set = new Set(tiles.map(([r, c]) => `${r},${c}`));
      const miss: string[] = [];
      for (const [r, c] of tiles) {
        const mc = l.cols - 1 - c;
        // 立柱是固定点阵（c%4===1），本身不左右对称；镜像位是立柱时不参与形状对称检查
        if (l.walls && r % 3 === 1 && mc % 4 === 1 && r > 0 && r < l.rows - 1 && mc > 0 && mc < l.cols - 1) continue;
        const mirror = `${r},${mc}`;
        if (!set.has(mirror)) miss.push(`${r},${c}`);
      }
      expect(miss, `第 ${l.id} 关 ${l.shape} 不对称：${miss.slice(0, 4).join(' ')}`).toEqual([]);
    }
  });

  it('一桩命案 / 每日案卷的线索对每个角色都能成立', () => {
    const rand = seededRand(99);
    const used = new Set<string>();
    for (let i = 0; i < 150; i++) {
      const r = buildRound(rand, used);
      expect(r, `第 ${i} 轮不应为 null`).not.toBeNull();
    }
  });
});

describe('第六幕：二十五年后（第 51–60 关）', () => {
  it('新关卡全部启用红房间低语，幕帘棋盘牌数为偶数且规模合理', () => {
    const curtains = LEVELS.filter((l) => l.shape === 'curtain');
    expect(curtains.length).toBeGreaterThanOrEqual(3);
    for (const l of LEVELS.filter((x) => x.id >= 51)) {
      const ly = layout(l);
      expect(l.whisper, `第 ${l.id} 关应启用低语`).toBeGreaterThan(0);
      expect(ly.tiles.length % 2, `第 ${l.id} 关牌数为奇数`).toBe(0);
      expect(ly.tiles.length, `第 ${l.id} 关牌数`).toBeGreaterThan(40);
      expect(ly.tiles.length / 2, `第 ${l.id} 关对数`).toBeGreaterThanOrEqual(l.types);
    }
  });

  it('第六章覆盖 51–60 关，低语与幕帘的机制标签齐全', () => {
    const ch6 = CHAPTERS.find((c) => c.id === 6);
    expect(ch6).toBeTruthy();
    expect(ch6!.firstLevel).toBe(51);
    expect(ch6!.lastLevel).toBe(60);
    expect(LEVELS.filter((l) => l.id >= 51 && l.id <= 60)).toHaveLength(10);
    expect(mechanics(LEVELS[50])).toContain('红房间低语');
    expect(mechanics(LEVELS[50])).toContain('幕帘');
    // 旧关卡没有被误加上低语
    expect(mechanics(LEVELS[49])).not.toContain('红房间低语');
    expect(mechanics(LEVELS[0])).not.toContain('红房间低语');
  });

  it('第六幕关卡的牌池包含主题宇宙，且逐关可解', () => {
    for (const l of LEVELS.filter((x) => x.id >= 51)) {
      expect(l.pool === 'all' || (l.pool as string[]).includes(l.theme), `第 ${l.id} 关主题不在池内`).toBe(true);
      const r = buildGridWithOrderSafe(l);
      expect(r, `第 ${l.id} 关应能构造出可回放的解`).not.toBeNull();
    }
  });
});

function buildGridWithOrderSafe(l: Level) {
  try {
    const { order } = buildGridWithOrder(l);
    return order;
  } catch {
    return null;
  }
}

describe('四重梦境的最长连续天数', () => {
  it('跨中断会重新计数，取历史最长', () => {
    const d = emptyDaily();
    const all = (k: string) => {
      d.cleared.push(k);
      d.quizCleared!.push(k);
      d.memoryCleared!.push(k);
      d.dossierCleared!.push(k);
    };
    for (const k of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06']) all(k);
    expect(longestPerfectRun(d)).toBe(3);
    expect(longestPerfectRun(emptyDaily())).toBe(0);
  });

  it('只有三种玩法完成的日子不计入连续', () => {
    const d = emptyDaily();
    d.cleared.push('2026-12-01', '2026-12-02');
    d.quizCleared!.push('2026-12-01', '2026-12-02');
    d.memoryCleared!.push('2026-12-01', '2026-12-02');
    d.dossierCleared!.push('2026-12-01');
    expect(longestPerfectRun(d)).toBe(1);
  });
});

describe('一桩命案的轮次推进（回归：第一轮就收工）', () => {
  it('一桩命案：命数恒为 0 时不会提前收工，只在满 8 轮才结束', () => {
    for (let done = 1; done <= 7; done++) {
      expect(shouldFinishRound({ roundClock: 0, lives: 0, roundsDone: done, limit: 8 }), `第 ${done} 轮后`).toBe(false);
    }
    expect(shouldFinishRound({ roundClock: 0, lives: 0, roundsDone: 8, limit: 8 })).toBe(true);
  });

  it('长夜马拉松：三次失误收工，或达到上限（理论无穷）才结束', () => {
    expect(shouldFinishRound({ roundClock: 12, lives: 2, roundsDone: 1, limit: Infinity })).toBe(false);
    expect(shouldFinishRound({ roundClock: 12, lives: 0, roundsDone: 1, limit: Infinity })).toBe(true);
  });
});
