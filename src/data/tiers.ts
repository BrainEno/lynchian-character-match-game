import type { UniverseId } from './characters';

export type CharacterTier = 'iconic' | 'featured' | 'archive';

export interface TierMeta {
  id: CharacterTier;
  label: string;
  en: string;
  short: string;
  description: string;
  rank: number;
}

export const TIER_ORDER: CharacterTier[] = ['iconic', 'featured', 'archive'];

export const TIERS: Record<CharacterTier, TierMeta> = {
  iconic: {
    id: 'iconic',
    label: '典藏',
    en: 'ICONIC',
    short: 'S',
    description: '双峰核心与各电影最具代表性的主角 / 符号角色，专属红幕动态演出。',
    rank: 0,
  },
  featured: {
    id: 'featured',
    label: '精选',
    en: 'FEATURED',
    short: 'A',
    description: '重要配角、经典反派与难忘名场面角色，墨金装裱静态档案。',
    rank: 1,
  },
  archive: {
    id: 'archive',
    label: '档案',
    en: 'ARCHIVE',
    short: 'B',
    description: '群像、过场与氛围型角色，克制的档案纸面静态卡。',
    rank: 2,
  },
};

/** 按主宇宙映射的关卡首次登场提示（与 src/levels.ts 进度对齐） */
export const UNIVERSE_FIRST_LEVEL: Record<UniverseId, string> = {
  tp: '第 1 关登场',
  bv: '第 4 关登场',
  lh: '第 5 关登场',
  md: '第 6 关登场',
  eh: '第 5 关登场',
  wh: '第 9 关登场',
  em: '第 7 关登场',
  du: '第 11 关登场',
  ss: '第 10 关登场',
  ie: '第 14 关登场',
};

/** 20 位典藏级角色（红幕动态雪碧图优先级） */
const ICONIC_IDS = new Set<string>([
  // 双峰 Twin Peaks (10) — 前期第 1–3 关即可解锁大半
  'cooper',
  'laura',
  'mfap',
  'loglady',
  'bob',
  'audrey',
  'giant',
  'gordon',
  'mrc',
  'dougie',
  // 蓝丝绒 Blue Velvet (2) — L4
  'frank',
  'dorothy',
  // 妖夜慌踪 Lost Highway (1) — L5
  'mystery',
  // 穆赫兰道 Mulholland Dr. (2) — L6
  'betty',
  'rita',
  // 橡皮头 Eraserhead (1) — L7
  'henry',
  // 我心狂野 Wild at Heart (1) — L9
  'sailor',
  // 象人 The Elephant Man (1) — L10
  'merrick',
  // 沙丘 Dune (1) — L11
  'paul',
  // 内陆帝国 Inland Empire (1) — L14
  'nikki',
]);

/** 23 位精选级角色 */
const FEATURED_IDS = new Set<string>([
  // 双峰 (9)
  'mike',
  'leland',
  'sarah',
  'diane',
  'jeffries',
  'woodsman',
  'experiment',
  'truman',
  'jacoby',
  // 穆赫兰道 (3)
  'dianeS',
  'cowboy',
  'rebekah',
  // 蓝丝绒 (2)
  'jeffrey',
  'sandy',
  // 妖夜慌踪 (2)
  'fred',
  'renee',
  // 橡皮头 (2)
  'baby',
  'ladyrad',
  // 我心狂野 (2)
  'lula',
  'bobbyperu',
  // 沙丘 (1)
  'baron',
  // 史崔特先生的故事 (1)
  'alvin',
  // 内陆帝国 (1)
  'rabbit',
]);

export function getCharacterTier(id: string): CharacterTier {
  if (ICONIC_IDS.has(id)) return 'iconic';
  if (FEATURED_IDS.has(id)) return 'featured';
  return 'archive';
}

export function getTierMeta(id: string): TierMeta {
  return TIERS[getCharacterTier(id)];
}

export function tierCounts(ids: string[]): Record<CharacterTier, number> {
  const out: Record<CharacterTier, number> = { iconic: 0, featured: 0, archive: 0 };
  for (const id of ids) out[getCharacterTier(id)] += 1;
  return out;
}
