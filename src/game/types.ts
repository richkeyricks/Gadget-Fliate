export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type ActiveTab = 'play' | 'album' | 'records';

export type MusicTrackId =
  | 'pesta_marimba'
  | 'taman_arcade'
  | 'disko_anak'
  | 'bintang_juara';

export type FruitExpression = 'happy' | 'wink' | 'cheery' | 'proud' | 'royal';

export type ItemCategory =
  | 'HP & Gadget'
  | 'Alat Gaming'
  | 'TV & Hiburan'
  | 'PC & Komputer'
  | 'Elektronik Rumah';

export type PreferredCategory = 'Semua' | ItemCategory;

export type JarSkinId = 'classic' | 'gaming_rgb' | 'sakura_glass' | 'cyber_gold' | 'vip_gold';

export interface FruitTier {
  level: number;
  name: string;
  category: ItemCategory;
  radius: number;
  scoreValue: number;
  colorPrimary: string;
  colorHighlight: string;
  colorCheek: string;
  colorOutline: string;
  accentColor: string;
  expression: FruitExpression;
  pitchHz: number;
  shopeeKeyword: string;
  funFact: string;
}

export type BadgeId =
  | 'first_merge'
  | 'combo_3'
  | 'reach_blender'
  | 'reach_pc'
  | 'score_1000'
  | 'reach_smarthome'
  | 'boss_10'
  | 'boss_50'
  | 'boss_100'
  | 'boss_500'
  | 'boss_1000'
  | 'score_500k'
  | 'score_1m';

export interface MilestoneBadge {
  id: BadgeId;
  title: string;
  description: string;
  accentColor: string;
}

export interface PhysicsBody {
  id: number;
  tier: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  radius: number;
  squishX: number;
  squishY: number;
  age: number;
  blinkTimer: number;
  happyTimer: number;
  mergedFlag: boolean;
}

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRotation: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'rect' | 'star';
  gravityScale?: number;
}

export interface FlashBurst {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface GiftOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  tierLevel: number;
}

export interface MergeRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingScore {
  x: number;
  y: number;
  text: string;
  subText?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FlyingCoinParticle {
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  life: number;
  maxLife: number;
  spinOffset: number;
}

export interface ScoreRecord {
  id: string;
  score: number;
  maxTier: number;
  merges: number;
  dateIso: string;
}

export interface ShopProductItem {
  title: string;
  customUrl: string;
  tierLevel: number;
  promoLabel: string;
}

export interface OnlineLeaderboardEntry {
  userId: string;
  playerName: string;
  bestScore: number;
  maxTier: number;
  merges: number;
  adTitle: string;
  adDescription: string;
  adUrl: string;
  shopName: string;
  affiliateId: string;
  shopProducts: ShopProductItem[];
  badgeLabel?: string;
  spotlightActive?: boolean;
}

export interface HallOfFameEntry {
  userId: string;
  playerName: string;
  lifetimePoints: number;
  maxTier: number;
  shopName: string;
  promoTitle: string;
  promoUrl: string;
}

export interface PlayerSaveData {
  bestScore: number;
  totalMerges: number;
  totalGames: number;
  totalGiftsOpened: number;
  totalGiftsClicked: number;
  dailyMissionDate: string;
  dailyGiftClicks: number;
  dailyMissionClaimed: boolean;
  unlockedTiers: number[];
  unlockedBadges: BadgeId[];
  recentRecords: ScoreRecord[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  preferredStartTrack: MusicTrackId;
  autoLevelMusic: boolean;
  preferredCategory: PreferredCategory;
  gameLevel: number;
  levelXp: number;
  highestLevel: number;
  checkInStreak: number;
  lastCheckInDate: string;
  pendingBonusBombs: number;
  pendingBonusZaps: number;
  pendingBonusScore: number;
  pendingBonusShakes: number;
  coins: number;
  unlockedSkins: JarSkinId[];
  selectedSkin: JarSkinId;
  dailyChallengeDate: string;
  dailyChallengeDone: boolean;
  referralCode: string;
  redeemedReferral: boolean;
  vipBuyerExpiresAt: number;
  vipBuyerClaimCount: number;
  lifetimePoints: number;
  claimedMilestoneTiers: number[];
  grandBonusTickets: number;
  grandBonusEnergy: number;
  bestAdventureScore: number;
  adventureBossDefeated: number;
  selectedHeroTier: number;
  spotlightExpiresAt: number;
  supportBonusCount: number;
  dailySupportTicketDate: string;
  dailySupportTicketCount: number;
}

export interface Adventure3DSummary {
  heroTier: number;
  pointsEarned: number;
  coinsEarned: number;
  bombsEarned: number;
  zapsEarned: number;
  shakesEarned: number;
  buttonsPressed: number;
  totalButtons: number;
  cratesOpened: number;
  dronesDefeated: number;
  bossDefeated: boolean;
  foundShopeeCrate: boolean;
  isGoldenHour?: boolean;
  reason: 'victory' | 'timeout' | 'ko' | 'exit';
}

