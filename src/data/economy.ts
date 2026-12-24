import { CHAR_MAP } from './characters';
import { SPRITE_MAP } from './sprites';
import { getCharacterTier, type CharacterTier } from './tiers';

export const TICKET_SYMBOL = '◆';
export const TICKET_LABEL = '梦境票';

/** 按稀有度定价（与 src/data/tiers.ts 对齐） */
export const TIER_SPRITE_COST: Record<CharacterTier, number> = {
  iconic: 300,
  featured: 180,
  archive: 80,
};

/** 新手破冰价：库珀 150 梦境票，让玩家前 1–2 关即可体验首次兑换 */
export const STARTER_PRICE_OVERRIDES: Record<string, number> = {
  cooper: 150,
};

export const REWARDS = {
  loginBase: 25,
  loginStreakStep: 5,
  loginMax: 50,
  loginWeekBonus: 60,
  linkFirstClear: 30,
  linkStarBonus: [0, 10, 20, 35] as const,
  linkRepeatClear: 10,
  modeComplete: 20,
  modeNewBest: 25,
  dailyItem: 40,
  dailyAllBonus: 50,
};

export function getSpriteCost(id: string): number {
  if (id in STARTER_PRICE_OVERRIDES) return STARTER_PRICE_OVERRIDES[id];
  return TIER_SPRITE_COST[getCharacterTier(id)];
}

export function isSpriteUnlocked(id: string, unlockedSprites: string[]): boolean {
  return unlockedSprites.includes(id);
}

export function calcLoginReward(streak: number): number {
  const s = Math.max(1, Math.floor(streak));
  const daily = Math.min(REWARDS.loginMax, REWARDS.loginBase + (s - 1) * REWARDS.loginStreakStep);
  const weekBonus = s % 7 === 0 ? REWARDS.loginWeekBonus : 0;
  return daily + weekBonus;
}

export function calcLinkReward(opts: {
  firstClear: boolean;
  stars: number;
  isDaily: boolean;
  alreadyDoneDaily: boolean;
}): number {
  const clampedStars = Math.max(0, Math.min(3, Math.floor(opts.stars)));
  if (opts.isDaily) {
    return opts.alreadyDoneDaily ? REWARDS.linkRepeatClear : REWARDS.dailyItem;
  }
  if (opts.firstClear) {
    return REWARDS.linkFirstClear + REWARDS.linkStarBonus[clampedStars];
  }
  return REWARDS.linkRepeatClear;
}

export function calcModeReward(opts: {
  isNewBest: boolean;
  isDaily: boolean;
  alreadyDoneDaily: boolean;
}): number {
  let total = REWARDS.modeComplete;
  if (opts.isNewBest) total += REWARDS.modeNewBest;
  if (opts.isDaily && !opts.alreadyDoneDaily) total += REWARDS.dailyItem;
  return total;
}

/** 是否存在「已收录 + 有动画 + 未兑换 + 当前积分够」的角色（用于菜单小红点） */
export function canAffordAnyLockedSprite(
  credits: number,
  seen: Record<string, number>,
  unlockedSprites: string[],
): boolean {
  for (const id of Object.keys(SPRITE_MAP)) {
    if ((seen[id] ?? 0) <= 0) continue;
    if (unlockedSprites.includes(id)) continue;
    if (credits >= getSpriteCost(id)) return true;
  }
  return false;
}

export interface RedeemTarget {
  id: string;
  zh: string;
  cost: number;
  missing: number;
  progress: number;
}

/** 下一个最接近兑换的目标角色（优先选已收录、成本最低的未解锁动画） */
export function nextRedeemTarget(
  credits: number,
  seen: Record<string, number>,
  unlockedSprites: string[],
): RedeemTarget | null {
  const candidates = Object.keys(SPRITE_MAP)
    .filter((id) => !unlockedSprites.includes(id))
    .map((id) => ({
      id,
      zh: CHAR_MAP[id]?.zh ?? id,
      cost: getSpriteCost(id),
      isSeen: (seen[id] ?? 0) > 0,
    }))
    .sort((a, b) => {
      if (a.isSeen !== b.isSeen) return a.isSeen ? -1 : 1;
      return a.cost - b.cost;
    });

  if (candidates.length === 0) return null;
  const pick = candidates[0];
  const missing = Math.max(0, pick.cost - credits);
  const progress = Math.max(0, Math.min(1, pick.cost > 0 ? credits / pick.cost : 1));
  return { id: pick.id, zh: pick.zh, cost: pick.cost, missing, progress };
}
