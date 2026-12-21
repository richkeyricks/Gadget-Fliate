import { BadgeId } from './types';

export const MAX_GAME_LEVEL = 1000;

export interface GameLevelSpec {
  level: number;
  rankTitle: string;
  difficultyLabel: string;
  pointsNeeded: number;
  gravityScale: number;
  restitution: number;
  overflowLimitSec: number;
  maxDropTier: number;
  dropCooldownMs: number;
}

export interface BossChallengeSpec {
  level: number;
  title: string;
  targetMerges: number;
  rewardScore: number;
  rewardBombs: number;
  badgeId: BadgeId;
}

export function isBossLevel(level: number): boolean {
  const lv = clampGameLevel(level);
  return lv >= 10 && lv % 10 === 0;
}

export function getBossChallenge(level: number): BossChallengeSpec | null {
  const lv = clampGameLevel(level);
  if (!isBossLevel(lv)) return null;

  let badgeId: BadgeId = 'boss_10';
  if (lv >= 1000) badgeId = 'boss_1000';
  else if (lv >= 500) badgeId = 'boss_500';
  else if (lv >= 100) badgeId = 'boss_100';
  else if (lv >= 50) badgeId = 'boss_50';

  const targetMerges = Math.min(10, 4 + Math.floor(lv / 80));

  return {
    level: lv,
    title: `Misi Boss Lv. ${lv}`,
    targetMerges,
    rewardScore: 150,
    rewardBombs: 1,
    badgeId,
  };
}

export function clampGameLevel(level: number): number {
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(MAX_GAME_LEVEL, Math.floor(level)));
}

export function getLevelRankInfo(level: number): {
  rankTitle: string;
  difficultyLabel: string;
} {
  const lv = clampGameLevel(level);
  if (lv >= 1000) {
    return { rankTitle: 'Legenda 1000', difficultyLabel: 'Terumit!' };
  }
  if (lv >= 601) {
    return { rankTitle: 'Master Ekstrem', difficultyLabel: 'Ekstrem' };
  }
  if (lv >= 301) {
    return { rankTitle: 'Sultan RGB', difficultyLabel: 'Sulit' };
  }
  if (lv >= 101) {
    return { rankTitle: 'Ahli Elektronik', difficultyLabel: 'Menantang' };
  }
  if (lv >= 21) {
    return { rankTitle: 'Jagoan Gadget', difficultyLabel: 'Menengah' };
  }
  return { rankTitle: 'Pemula Santai', difficultyLabel: 'Mudah' };
}

export function getPointsNeededForLevel(level: number): number {
  const lv = clampGameLevel(level);
  if (lv >= MAX_GAME_LEVEL) return 0;
  // Lv 1 = 90 pts (super fast & fun), Lv 10 = 235, Lv 100 = 1,920, Lv 999 = ~19,500
  return Math.round(75 + lv * 14 + Math.pow(lv, 1.18) * 1.45);
}

export function getLevelSpec(level: number): GameLevelSpec {
  const lv = clampGameLevel(level);
  const progress = (lv - 1) / (MAX_GAME_LEVEL - 1); // 0.0 at Lv 1 -> 1.0 at Lv 1000
  const { rankTitle, difficultyLabel } = getLevelRankInfo(lv);

  // Smooth curve so early levels stay gentle and high levels (100 -> 1000) get intense
  const curve = Math.pow(progress, 0.72);

  let maxDropTier = 3;
  if (lv >= 400) maxDropTier = 6;
  else if (lv >= 100) maxDropTier = 5;
  else if (lv >= 16) maxDropTier = 4;

  return {
    level: lv,
    rankTitle,
    difficultyLabel,
    pointsNeeded: getPointsNeededForLevel(lv),
    gravityScale: Number((0.92 + curve * 0.52).toFixed(3)), // 0.92 -> 1.44
    restitution: Number((0.20 + curve * 0.18).toFixed(3)), // 0.20 -> 0.38
    overflowLimitSec: Number((4.4 - curve * 2.4).toFixed(2)), // 4.4s -> 2.0s
    maxDropTier,
    dropCooldownMs: Math.round(410 - curve * 145), // 410ms -> 265ms
  };
}

export function pickDropTierForLevel(level: number): number {
  const { maxDropTier } = getLevelSpec(level);
  if (maxDropTier <= 3) {
    const r = Math.random();
    if (r < 0.44) return 1;
    if (r < 0.78) return 2;
    return 3;
  }
  if (maxDropTier === 4) {
    const weights = [0.35, 0.3, 0.21, 0.14];
    const r = Math.random();
    let sum = 0;
    for (let i = 0; i < 4; i++) {
      sum += weights[i];
      if (r <= sum) return i + 1;
    }
    return 1;
  }
  if (maxDropTier === 5) {
    const weights = [0.27, 0.26, 0.21, 0.15, 0.11];
    const r = Math.random();
    let sum = 0;
    for (let i = 0; i < 5; i++) {
      sum += weights[i];
      if (r <= sum) return i + 1;
    }
    return 2;
  }
  // Lv 400..1000: up to Tier 6 (Blender) drops from top — hardest packing puzzle!
  const weights = [0.22, 0.22, 0.2, 0.16, 0.12, 0.08];
  const r = Math.random();
  let sum = 0;
  for (let i = 0; i < 6; i++) {
    sum += weights[i];
    if (r <= sum) return i + 1;
  }
  return 3;
}

export function applyLevelXp(
  startLevel: number,
  startXp: number,
  earnedXp: number
): {
  nextLevel: number;
  nextXp: number;
  levelsGained: number;
  bonusBombs: number;
  bonusZaps: number;
  bonusScore: number;
} {
  let lv = clampGameLevel(startLevel);
  let xp = Math.max(0, startXp + Math.max(0, Math.round(earnedXp)));
  let levelsGained = 0;
  let bonusBombs = 0;
  let bonusZaps = 0;
  let bonusScore = 0;

  while (lv < MAX_GAME_LEVEL) {
    const needed = getPointsNeededForLevel(lv);
    if (xp < needed) break;
    xp -= needed;
    lv += 1;
    levelsGained += 1;
    bonusScore += 25;
    if (lv % 3 === 0) bonusBombs += 1;
    if (lv % 5 === 0) bonusZaps += 1;
  }

  if (lv >= MAX_GAME_LEVEL) {
    lv = MAX_GAME_LEVEL;
    xp = 0;
  }

  return {
    nextLevel: lv,
    nextXp: xp,
    levelsGained,
    bonusBombs,
    bonusZaps,
    bonusScore,
  };
}
