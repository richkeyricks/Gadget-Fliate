import { clampGameLevel } from './levels';
import {
  BadgeId,
  JarSkinId,
  MusicTrackId,
  PlayerSaveData,
  PreferredCategory,
  ScoreRecord,
} from './types';
import { getWibDateKey } from './week';

const STORAGE_KEY = 'buahCeria_save_v1';

const VALID_TRACKS: MusicTrackId[] = [
  'pesta_marimba',
  'taman_arcade',
  'disko_anak',
  'bintang_juara',
];

const VALID_CATEGORIES: PreferredCategory[] = [
  'Semua',
  'HP & Gadget',
  'Alat Gaming',
  'TV & Hiburan',
  'PC & Komputer',
  'Elektronik Rumah',
];

const VALID_SKINS: JarSkinId[] = [
  'classic',
  'gaming_rgb',
  'sakura_glass',
  'cyber_gold',
  'vip_gold',
];

function generateReferralCode(): string {
  const num = Math.floor(100 + Math.random() * 900);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const a = chars[Math.floor(Math.random() * chars.length)];
  const b = chars[Math.floor(Math.random() * chars.length)];
  return `GG-${a}${b}${num}`;
}

function createDefaultSave(): PlayerSaveData {
  const todayKey = getWibDateKey();
  return {
    bestScore: 0,
    totalMerges: 0,
    totalGames: 0,
    totalGiftsOpened: 0,
    totalGiftsClicked: 0,
    dailyMissionDate: todayKey,
    dailyGiftClicks: 0,
    dailyMissionClaimed: false,
    unlockedTiers: [1, 2, 3],
    unlockedBadges: [],
    recentRecords: [],
    soundEnabled: true,
    musicEnabled: true,
    preferredStartTrack: 'pesta_marimba',
    autoLevelMusic: true,
    preferredCategory: 'Semua',
    gameLevel: 1,
    levelXp: 0,
    highestLevel: 1,
    checkInStreak: 0,
    lastCheckInDate: '',
    pendingBonusBombs: 0,
    pendingBonusZaps: 0,
    pendingBonusScore: 0,
    pendingBonusShakes: 0,
    coins: 30,
    unlockedSkins: ['classic'],
    selectedSkin: 'classic',
    dailyChallengeDate: todayKey,
    dailyChallengeDone: false,
    referralCode: generateReferralCode(),
    redeemedReferral: false,
    vipBuyerExpiresAt: 0,
    vipBuyerClaimCount: 0,
    lifetimePoints: 0,
    claimedMilestoneTiers: [],
    grandBonusTickets: 1,
    grandBonusEnergy: 0,
    bestAdventureScore: 0,
    adventureBossDefeated: 0,
    selectedHeroTier: 1,
    spotlightExpiresAt: 0,
    supportBonusCount: 0,
    dailySupportTicketDate: todayKey,
    dailySupportTicketCount: 0,
  };
}

export function loadSaveData(): PlayerSaveData {
  const todayKey = getWibDateKey();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultSave();
    }
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    const isSameDay = parsed.dailyMissionDate === todayKey;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      totalMerges: typeof parsed.totalMerges === 'number' ? parsed.totalMerges : 0,
      totalGames: typeof parsed.totalGames === 'number' ? parsed.totalGames : 0,
      totalGiftsOpened:
        typeof parsed.totalGiftsOpened === 'number' ? parsed.totalGiftsOpened : 0,
      totalGiftsClicked:
        typeof parsed.totalGiftsClicked === 'number' ? parsed.totalGiftsClicked : 0,
      dailyMissionDate: todayKey,
      dailyGiftClicks:
        isSameDay && typeof parsed.dailyGiftClicks === 'number'
          ? parsed.dailyGiftClicks
          : 0,
      dailyMissionClaimed:
        isSameDay && typeof parsed.dailyMissionClaimed === 'boolean'
          ? parsed.dailyMissionClaimed
          : false,
      unlockedTiers: Array.isArray(parsed.unlockedTiers) && parsed.unlockedTiers.length > 0
        ? Array.from(new Set(parsed.unlockedTiers)).sort((a, b) => a - b)
        : [1, 2, 3],
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? (Array.from(new Set(parsed.unlockedBadges)) as BadgeId[])
        : [],
      recentRecords: Array.isArray(parsed.recentRecords) ? parsed.recentRecords.slice(0, 5) : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
      preferredStartTrack: VALID_TRACKS.includes(parsed.preferredStartTrack as MusicTrackId)
        ? (parsed.preferredStartTrack as MusicTrackId)
        : 'pesta_marimba',
      autoLevelMusic:
        typeof parsed.autoLevelMusic === 'boolean' ? parsed.autoLevelMusic : true,
      preferredCategory: VALID_CATEGORIES.includes(
        parsed.preferredCategory as PreferredCategory
      )
        ? (parsed.preferredCategory as PreferredCategory)
        : 'Semua',
      gameLevel: clampGameLevel(
        typeof parsed.gameLevel === 'number' ? parsed.gameLevel : 1
      ),
      levelXp:
        typeof parsed.levelXp === 'number' && parsed.levelXp >= 0
          ? Math.floor(parsed.levelXp)
          : 0,
      highestLevel: clampGameLevel(
        typeof parsed.highestLevel === 'number'
          ? parsed.highestLevel
          : typeof parsed.gameLevel === 'number'
            ? parsed.gameLevel
            : 1
      ),
      checkInStreak:
        typeof parsed.checkInStreak === 'number'
          ? Math.max(0, Math.min(7, Math.floor(parsed.checkInStreak)))
          : 0,
      lastCheckInDate:
        typeof parsed.lastCheckInDate === 'string' ? parsed.lastCheckInDate : '',
      pendingBonusBombs:
        typeof parsed.pendingBonusBombs === 'number'
          ? Math.max(0, Math.min(9, Math.floor(parsed.pendingBonusBombs)))
          : 0,
      pendingBonusZaps:
        typeof parsed.pendingBonusZaps === 'number'
          ? Math.max(0, Math.min(9, Math.floor(parsed.pendingBonusZaps)))
          : 0,
      pendingBonusScore:
        typeof parsed.pendingBonusScore === 'number'
          ? Math.max(0, Math.min(2000, Math.floor(parsed.pendingBonusScore)))
          : 0,
      pendingBonusShakes:
        typeof parsed.pendingBonusShakes === 'number'
          ? Math.max(0, Math.min(9, Math.floor(parsed.pendingBonusShakes)))
          : 0,
      coins:
        typeof parsed.coins === 'number' && parsed.coins >= 0
          ? Math.floor(parsed.coins)
          : 30,
      unlockedSkins: Array.isArray(parsed.unlockedSkins)
        ? (Array.from(
            new Set([
              'classic',
              ...parsed.unlockedSkins.filter((s) => VALID_SKINS.includes(s as JarSkinId)),
            ])
          ) as JarSkinId[])
        : ['classic'],
      selectedSkin: VALID_SKINS.includes(parsed.selectedSkin as JarSkinId)
        ? (parsed.selectedSkin as JarSkinId)
        : 'classic',
      dailyChallengeDate: todayKey,
      dailyChallengeDone:
        parsed.dailyChallengeDate === todayKey &&
        typeof parsed.dailyChallengeDone === 'boolean'
          ? parsed.dailyChallengeDone
          : false,
      referralCode:
        typeof parsed.referralCode === 'string' && parsed.referralCode.length >= 4
          ? parsed.referralCode
          : generateReferralCode(),
      redeemedReferral:
        typeof parsed.redeemedReferral === 'boolean' ? parsed.redeemedReferral : false,
      vipBuyerExpiresAt:
        typeof parsed.vipBuyerExpiresAt === 'number' && parsed.vipBuyerExpiresAt > 0
          ? parsed.vipBuyerExpiresAt
          : 0,
      vipBuyerClaimCount:
        typeof parsed.vipBuyerClaimCount === 'number' && parsed.vipBuyerClaimCount >= 0
          ? Math.floor(parsed.vipBuyerClaimCount)
          : 0,
      lifetimePoints: Math.max(
        typeof parsed.bestScore === 'number' && parsed.bestScore >= 0
          ? Math.floor(parsed.bestScore)
          : 0,
        typeof parsed.lifetimePoints === 'number' && parsed.lifetimePoints >= 0
          ? Math.floor(parsed.lifetimePoints)
          : 0
      ),
      claimedMilestoneTiers: Array.isArray(parsed.claimedMilestoneTiers)
        ? Array.from(
            new Set(
              parsed.claimedMilestoneTiers
                .filter((t) => typeof t === 'number' && t >= 1 && t <= 10)
                .map((t) => Math.floor(t))
            )
          ).sort((a, b) => a - b)
        : [],
      grandBonusTickets:
        typeof parsed.grandBonusTickets === 'number' && parsed.grandBonusTickets >= 0
          ? Math.max(0, Math.min(99, Math.floor(parsed.grandBonusTickets)))
          : 1,
      grandBonusEnergy:
        typeof parsed.grandBonusEnergy === 'number' && parsed.grandBonusEnergy >= 0
          ? Math.max(0, Math.min(99, Math.floor(parsed.grandBonusEnergy)))
          : 0,
      bestAdventureScore:
        typeof parsed.bestAdventureScore === 'number' && parsed.bestAdventureScore >= 0
          ? Math.floor(parsed.bestAdventureScore)
          : 0,
      adventureBossDefeated:
        typeof parsed.adventureBossDefeated === 'number' && parsed.adventureBossDefeated >= 0
          ? Math.floor(parsed.adventureBossDefeated)
          : 0,
      selectedHeroTier:
        typeof parsed.selectedHeroTier === 'number'
          ? Math.max(1, Math.min(11, Math.floor(parsed.selectedHeroTier)))
          : 1,
      spotlightExpiresAt:
        typeof parsed.spotlightExpiresAt === 'number' && parsed.spotlightExpiresAt > 0
          ? parsed.spotlightExpiresAt
          : 0,
      supportBonusCount:
        typeof parsed.supportBonusCount === 'number' && parsed.supportBonusCount >= 0
          ? Math.floor(parsed.supportBonusCount)
          : 0,
      dailySupportTicketDate: todayKey,
      dailySupportTicketCount:
        parsed.dailySupportTicketDate === todayKey &&
        typeof parsed.dailySupportTicketCount === 'number' &&
        parsed.dailySupportTicketCount >= 0
          ? Math.min(20, Math.floor(parsed.dailySupportTicketCount))
          : 0,
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data: PlayerSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode failures silently
  }
}

export function recordFinishedRun(
  prev: PlayerSaveData,
  score: number,
  maxTier: number,
  merges: number
): PlayerSaveData {
  const newRecord: ScoreRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    score,
    maxTier,
    merges,
    dateIso: new Date().toISOString(),
  };

  const nextRecords =
    score > 0
      ? [...prev.recentRecords, newRecord]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
      : prev.recentRecords;

  const next: PlayerSaveData = {
    ...prev,
    bestScore: Math.max(prev.bestScore, score),
    totalGames: prev.totalGames + 1,
    recentRecords: nextRecords,
    lifetimePoints: prev.lifetimePoints + Math.max(0, Math.floor(score)),
  };
  persistSaveData(next);
  return next;
}

export function applyShareBonusToSave(
  prev: PlayerSaveData,
  updatedScore: number,
  addedDelta = 0
): PlayerSaveData {
  const nextBest = Math.max(prev.bestScore, updatedScore);
  const next: PlayerSaveData = {
    ...prev,
    bestScore: nextBest,
    lifetimePoints: prev.lifetimePoints + Math.max(0, Math.floor(addedDelta)),
  };
  persistSaveData(next);
  return next;
}

export function clearPersonalRecords(prev: PlayerSaveData): PlayerSaveData {
  const next: PlayerSaveData = {
    ...prev,
    bestScore: 0,
    totalMerges: 0,
    totalGames: 0,
    totalGiftsOpened: 0,
    totalGiftsClicked: 0,
    recentRecords: [],
  };
  persistSaveData(next);
  return next;
}
