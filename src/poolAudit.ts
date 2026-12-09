/**
 * 角色池审计：逐关检查“跨宇宙客串”标注是否与实际使用的角色一致。
 *
 * 审计使用与游戏完全相同的选角函数（pickTypes），只是把随机源换成固定种子，
 * 因此结果可复现。界面上的“含跨宇宙客串”标签依赖 guestCount，这里验证两者一致。
 */
import { CHARACTERS, CHAR_MAP, type UniverseId } from './data/characters';
import { LEVELS, type Level } from './levels';
import { guestCount, layout, pickTypes } from './game';
import { seededRand } from './rng';

export interface PoolReport {
  id: number;
  zh: string;
  pool: UniverseId[] | 'all';
  theme: UniverseId;
  pairs: number; // 本关的牌对数
  types: number; // 实际使用的角色种数（不超过 level.types 与对数）
  poolSize: number; // 主题宇宙内的角色总数
  guests: string[]; // 客串角色的 id
  guestUniverses: UniverseId[]; // 客串角色所属的宇宙（去重）
  annotated: boolean; // 按规则应当标注“跨宇宙客串”
  themeInPool: boolean; // 主题宇宙是否在角色池内
}

const inPool = (level: Level, id: string) =>
  level.pool === 'all' || level.pool.includes(CHAR_MAP[id].u);

/** 审计单关。seed 默认与关卡 id 相关，保证每次结果相同 */
export function auditLevel(level: Level, seed = 1000 + level.id): PoolReport {
  const pairs = Math.floor(layout(level).tiles.length / 2);
  const types = pickTypes(level, Math.min(level.types, pairs), seededRand(seed));
  const guests = types.filter((id) => !inPool(level, id));
  const poolSize =
    level.pool === 'all' ? CHARACTERS.length : CHARACTERS.filter((c) => (level.pool as UniverseId[]).includes(c.u)).length;
  return {
    id: level.id,
    zh: level.zh,
    pool: level.pool,
    theme: level.theme,
    pairs,
    types: types.length,
    poolSize,
    guests,
    guestUniverses: [...new Set(guests.map((id) => CHAR_MAP[id].u))],
    annotated: guestCount(level) > 0,
    themeInPool: level.pool === 'all' || level.pool.includes(level.theme),
  };
}

export const auditAll = (): PoolReport[] => LEVELS.map((l) => auditLevel(l));

/**
 * 发现的问题列表（空数组表示通过）：
 * - 标注与实际客串不一致
 * - 同一关内出现重复的角色种类
 * - 主题宇宙不在角色池内
 */
export function auditProblems(reports: PoolReport[], levels: Level[] = LEVELS): string[] {
  const problems: string[] = [];
  reports.forEach((r) => {
    const level = levels.find((l) => l.id === r.id);
    if (!level) return;
    if (r.annotated !== r.guests.length > 0) {
      problems.push(`第 ${r.id} 关：标注为${r.annotated ? '' : '非'}客串，但实际客串 ${r.guests.length} 位`);
    }
    if (r.guests.length !== guestCount(level)) {
      problems.push(`第 ${r.id} 关：客串数量 ${r.guests.length} 与 guestCount ${guestCount(level)} 不一致`);
    }
    if (new Set(r.guests).size !== r.guests.length) problems.push(`第 ${r.id} 关：客串角色重复`);
    if (!r.themeInPool) problems.push(`第 ${r.id} 关：主题宇宙 ${r.theme} 不在角色池内`);
  });
  return problems;
}

/** 汇总：每关池内/客串数量，用于在文档或测试中快速查看 */
export function poolTable(reports: PoolReport[]): string[] {
  return reports.map((r) => {
    const tag = r.annotated ? `客串 ${r.guests.length} 位（${r.guestUniverses.join('/')}）` : '池内';
    return `第 ${String(r.id).padStart(2, '0')} 关 ${r.zh}：${r.types} 种 / 池 ${r.poolSize} · ${tag}`;
  });
}
