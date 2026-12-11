import { CHARACTERS, UNI, type Character } from '../data/characters';
import type { Rand } from '../rng';

/**
 * 「一桩命案」的纯逻辑：抽题、生成线索。
 *
 * 单独放在这里是为了能直接测试——组件的渲染与计时不适合跑几百轮，
 * 但「三张证据是否同属一部作品」「答案是否在证据里」这类规则必须被反复验证。
 */

export type ClueKind = 'line' | 'work' | 'scene';

export interface Round {
  clues: string[];
  answer: string;
  kind: ClueKind;
  prompt: string;
  hint: string;
}

const SCENE_ZH: Record<string, string> = {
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

export function buildRound(rand: Rand, used: Set<string>): Round | null {
  if (!GROUPS.length) return null;
  // 优先挑还有「没考过的人」的作品线，保证长期玩不重样
  const fresh = GROUPS.filter((g) => g.some((c) => !used.has(c.id)));
  const pool = shuffleChars(fresh.length ? fresh : GROUPS, rand)[0];
  const three = shuffleChars(pool, rand).slice(0, 3);
  const answer = three[Math.floor(rand() * three.length)];
  used.add(answer.id);
  const uni = UNI[answer.u];
  const kinds: ClueKind[] = ['line', 'work', 'scene'];
  const kind = kinds[Math.floor(rand() * kinds.length)];

  const prompt =
    kind === 'line'
      ? `档案摘录：「${snippet(answer.line)}」——这应该是谁？`
      : kind === 'work'
        ? `《${uni.zh}》的案卷里，哪一份写的是 ${answer.zh}？`
        : `现场：${SCENE_ZH[answer.scene] ?? uni.zh}。找到属于这里的档案。`;

  const hint =
    kind === 'line'
      ? `库珀的直觉：${answer.zh} 的档案里出现过「${snippet(answer.line).slice(0, 8)}」。`
      : kind === 'work'
        ? `库珀的直觉：${answer.zh} 来自《${answer.work}》。`
        : `库珀的直觉：${answer.zh} 的现场是「${SCENE_ZH[answer.scene] ?? uni.zh}」。`;

  return { clues: three.map((c) => c.id), answer: answer.id, kind, prompt, hint };
}
