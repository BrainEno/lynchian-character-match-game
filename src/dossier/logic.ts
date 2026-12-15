import { CHARACTERS, UNI, type Character } from '../data/characters';
import type { Rand } from '../rng';

/**
 * 「一桩命案」的纯逻辑：抽题、生成线索。
 *
 * 单独放在这里是为了能直接测试——组件的渲染与计时不适合跑几百轮，
 * 但「三张证据是否同属一部作品」「答案是否在证据里」这类规则必须被反复验证。
 */

export type ClueKind = 'line' | 'work' | 'scene';

/**
 * 决定一轮结束后是收工还是继续下一轮。
 * - 一桩命案（roundClock === 0）：由整局时钟与轮数上限（limit）决定收工，跟「命数」无关
 * - 长夜马拉松（roundClock > 0）：三次失误（lives 归零）也会收工
 * 返回是否结束。注意一桩命案里 lives 恒为 0，不能拿它当收工条件——否则第一轮就会结束。
 */
export function shouldFinishRound(opts: {
  roundClock: number;
  lives: number;
  roundsDone: number;
  limit: number;
}): boolean {
  if (opts.roundsDone >= opts.limit) return true;
  if (opts.roundClock > 0 && opts.lives <= 0) return true;
  return false;
}

export interface Round {
  clues: string[];
  answer: string;
  kind: ClueKind;
  prompt: string;
  hint: string;
}

export const SCENE_ZH: Record<string, string> = {
  lodge: '红房间',
  woods: '林间',
  velvet: '蓝丝绒房间',
  hwy: '公路',
  desert: '荒漠',
  mulholland: '好莱坞',
  industrial: '工业区',
  sepia: '旧照片',
  dune: '沙丘',
  field: '田野',
  empire: '内陆',
  roadhouse: '公路酒馆',
  giedi: '吉迪',
};

/** 稳定的字符串洗牌（传入种子随机数即可复现） */
export function shuffleChars<T>(arr: T[], rand: Rand): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 取一句话里最有辨识度的短片段（用于摘录式线索） */
export function snippet(line: string): string {
  const parts = line.split(/[，。；、]/).map((p) => p.trim()).filter(Boolean);
  const pick = parts.find((p) => p.length >= 6) ?? parts[0] ?? line;
  return pick.length > 26 ? pick.slice(0, 26) + '…' : pick;
}

/** 按作品线分组：只有同一部作品的角色才能互为干扰项 */
function groups(): Character[][] {
  const m = new Map<string, Character[]>();
  for (const c of CHARACTERS) {
    const g = m.get(c.u) ?? [];
    g.push(c);
    m.set(c.u, g);
  }
  return [...m.values()].filter((g) => g.length >= 3);
}

const GROUPS = groups();

/** 把「双峰 / 双峰：回归」这类跨作品字段拆成作品名集合 */
export function workTitles(c: Character): string[] {
  return c.work
    .split('/')
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * 为指定的答案与另外两张证据生成一条「能唯一锁定答案」的线索。
 *
 * 为什么必须唯一：三张卡同属一部作品线（同一宇宙），如果线索只写了作品线名或
 * 一个人人共有的场景，三张卡都符合——玩家只能瞎猜。
 * 所以这里逐项检查：答案的台词摘要 / 作品名 / 现场，必须在另外两张卡上都不成立；
 * 不满足就返回 null，由上层换一种线索或换一组三张卡。
 */
export function makeClue(
  kind: ClueKind,
  answer: Character,
  others: Character[],
): { prompt: string; hint: string } | null {
  const uni = UNI[answer.u];
  if (kind === 'line') {
    const snip = snippet(answer.line);
    const core = snip.replace(/…$/, '');
    if (core.length < 4) return null;
    if (others.some((c) => c.line.includes(core) || snippet(c.line).replace(/…$/, '') === core)) return null;
    return {
      prompt: `档案摘录：「${snip}」——这应该是谁？`,
      hint: `库珀的直觉：${answer.zh} 的档案里出现过「${snip.slice(0, 8)}」。`,
    };
  }
  if (kind === 'work') {
    const otherTitles = new Set(others.flatMap((c) => workTitles(c)));
    const title = workTitles(answer).find((t) => !otherTitles.has(t));
    if (!title) return null;
    return {
      prompt: `《${title}》的案卷里，哪一份写的是 ${answer.zh}？`,
      hint: `库珀的直觉：${answer.zh} 来自《${title}》。`,
    };
  }
  // 现场：同一个现场里出现了别的人，这条线索就无法锁定答案
  if (others.some((c) => c.scene === answer.scene)) return null;
  const place = SCENE_ZH[answer.scene] ?? uni.zh;
  return {
    prompt: `现场：${place}。找到属于这里的档案。`,
    hint: `库珀的直觉：${answer.zh} 的现场是「${place}」。`,
  };
}

const KINDS: ClueKind[] = ['line', 'work', 'scene'];

export function buildRound(rand: Rand, used: Set<string>): Round | null {
  if (!GROUPS.length) return null;
  // 优先挑还有「没考过的人」的作品线，保证长期玩不重样
  const fresh = GROUPS.filter((g) => g.some((c) => !used.has(c.id)));
  const pools = shuffleChars(fresh.length ? fresh : GROUPS, rand);
  for (const pool of pools) {
    for (let attempt = 0; attempt < 16; attempt++) {
      const three = shuffleChars(pool, rand).slice(0, 3);
      if (three.length < 3) break;
      const order = shuffleChars(three, rand);
      const answer = order.find((c) => !used.has(c.id)) ?? order[0];
      const others = three.filter((c) => c.id !== answer.id);
      for (const kind of shuffleChars(KINDS, rand)) {
        const clue = makeClue(kind, answer, others);
        if (!clue) continue;
        used.add(answer.id);
        return { clues: three.map((c) => c.id), answer: answer.id, kind, prompt: clue.prompt, hint: clue.hint };
      }
    }
  }
  // 兜底：档案摘录对每个角色都是唯一的，正常情况下走不到这里
  const pool = pools[0];
  const three = shuffleChars(pool, rand).slice(0, 3);
  const answer = three[0];
  const others = three.slice(1);
  const clue = makeClue('line', answer, others);
  if (!clue) return null;
  used.add(answer.id);
  return { clues: three.map((c) => c.id), answer: answer.id, kind: 'line', prompt: clue.prompt, hint: clue.hint };
}
