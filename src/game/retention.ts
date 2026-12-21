export interface DailyCheckInReward {
  day: number;
  label: string;
  bombs: number;
  zaps: number;
  score: number;
}

export const DAILY_CHECKIN_REWARDS: DailyCheckInReward[] = [
  { day: 1, label: '+50 Poin', bombs: 0, zaps: 0, score: 50 },
  { day: 2, label: '+1 Kilat', bombs: 0, zaps: 1, score: 0 },
  { day: 3, label: '+1 Bom', bombs: 1, zaps: 0, score: 0 },
  { day: 4, label: '+120 Poin', bombs: 0, zaps: 0, score: 120 },
  { day: 5, label: '+1 Bom & Kilat', bombs: 1, zaps: 1, score: 0 },
  { day: 6, label: '+200 Poin', bombs: 0, zaps: 0, score: 200 },
  { day: 7, label: '2 Bom + 300 Pts', bombs: 2, zaps: 1, score: 300 },
];

export interface CheckInStatus {
  canClaimToday: boolean;
  currentStreak: number;
  nextDayIndex: number; // 1..7
  todayReward: DailyCheckInReward;
}

export function getCheckInStatus(
  lastCheckInDate: string,
  savedStreak: number,
  todayKey: string,
  yesterdayKey: string
): CheckInStatus {
  const alreadyClaimedToday = lastCheckInDate === todayKey;
  if (alreadyClaimedToday) {
    const activeDay = Math.max(1, Math.min(7, savedStreak || 1));
    return {
      canClaimToday: false,
      currentStreak: activeDay,
      nextDayIndex: activeDay,
      todayReward: DAILY_CHECKIN_REWARDS[activeDay - 1],
    };
  }

  const continuedYesterday = lastCheckInDate === yesterdayKey && savedStreak > 0;
  const nextDay = continuedYesterday ? (savedStreak % 7) + 1 : 1;
  return {
    canClaimToday: true,
    currentStreak: continuedYesterday ? savedStreak : 0,
    nextDayIndex: nextDay,
    todayReward: DAILY_CHECKIN_REWARDS[nextDay - 1],
  };
}

export interface LuckySpinSlice {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  textColor: string;
  bombs: number;
  zaps: number;
  score: number;
  opensPromo?: boolean;
}

export const LUCKY_SPIN_SLICES: LuckySpinSlice[] = [
  {
    id: 'bomb_1',
    label: '+1 Bom Ledak Dekat',
    shortLabel: '+1 Bom',
    color: '#FB923C',
    textColor: '#FFFFFF',
    bombs: 1,
    zaps: 0,
    score: 0,
  },
  {
    id: 'score_50',
    label: '+50 Poin Ekstra',
    shortLabel: '+50 Poin',
    color: '#FACC15',
    textColor: '#292524',
    bombs: 0,
    zaps: 0,
    score: 50,
  },
  {
    id: 'zap_1',
    label: '+1 Gabung Kilat',
    shortLabel: '+1 Kilat',
    color: '#38BDF8',
    textColor: '#FFFFFF',
    bombs: 0,
    zaps: 1,
    score: 0,
  },
  {
    id: 'score_100',
    label: '+100 Poin Skor!',
    shortLabel: '+100 Poin',
    color: '#34D399',
    textColor: '#064E3B',
    bombs: 0,
    zaps: 0,
    score: 100,
  },
  {
    id: 'jackpot_power',
    label: 'Jackpot +1 Bom & +1 Kilat',
    shortLabel: 'Bom+Kilat',
    color: '#A78BFA',
    textColor: '#FFFFFF',
    bombs: 1,
    zaps: 1,
    score: 0,
  },
  {
    id: 'promo_gift',
    label: 'Kado Promo +60 Poin',
    shortLabel: 'Kado Promo',
    color: '#FB7185',
    textColor: '#FFFFFF',
    bombs: 0,
    zaps: 0,
    score: 60,
    opensPromo: true,
  },
];

export function getWibMidnightCountdown(now: Date = new Date()): string {
  const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
  const wibNow = new Date(now.getTime() + WIB_OFFSET_MS);
  const totalSecToday =
    wibNow.getUTCHours() * 3600 +
    wibNow.getUTCMinutes() * 60 +
    wibNow.getUTCSeconds();
  const remaining = Math.max(0, 86400 - totalSecToday);
  const hh = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export interface JarSkinSpec {
  id: 'classic' | 'gaming_rgb' | 'sakura_glass' | 'cyber_gold' | 'vip_gold';
  name: string;
  cost: number;
  wallFill: string;
  rimStroke: string;
  glowColor: string;
  description: string;
}

export const JAR_SKINS: JarSkinSpec[] = [
  {
    id: 'classic',
    name: 'Kaca Langit Biru',
    cost: 0,
    wallFill: '#BAE6FD',
    rimStroke: '#38BDF8',
    glowColor: '#0EA5E9',
    description: 'Tampilan bersih cerah bawaan',
  },
  {
    id: 'gaming_rgb',
    name: 'Meja Gaming RGB',
    cost: 60,
    wallFill: '#DDD6FE',
    rimStroke: '#8B5CF6',
    glowColor: '#06B6D4',
    description: 'Bingkai neon ungu-biru ala setup pro',
  },
  {
    id: 'sakura_glass',
    name: 'Kaca Sakura Estetik',
    cost: 90,
    wallFill: '#FBCFE8',
    rimStroke: '#EC4899',
    glowColor: '#F472B6',
    description: 'Warna merah muda lembut menawan',
  },
  {
    id: 'cyber_gold',
    name: 'Kapsul Emas Juara',
    cost: 120,
    wallFill: '#FDE68A',
    rimStroke: '#D97706',
    glowColor: '#F59E0B',
    description: 'Bingkai mewah khusus kolektor gadget',
  },
  {
    id: 'vip_gold',
    name: 'Bingkai Emas VIP Pembeli',
    cost: 220,
    wallFill: '#FEF08A',
    rimStroke: '#F59E0B',
    glowColor: '#FACC15',
    description: 'Bingkai berkilau emas VIP — gratis lewat klaim VIP Pembeli!',
  },
];

export const VIP_BUYER_REWARD = {
  scoreBoost: 500,
  coinsBoost: 35,
  bombsBoost: 1,
  zapsBoost: 1,
  durationMs: 48 * 60 * 60 * 1000,
} as const;

export function getJarSkinSpec(skinId: string): JarSkinSpec {
  return JAR_SKINS.find((s) => s.id === skinId) || JAR_SKINS[0];
}

export const POWERUP_SHOP_COSTS = {
  bomb: 40,
  zap: 45,
  shake: 30,
  ticket3d: 55,
  spotlight: 85,
} as const;

export const SPOTLIGHT_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_DAILY_SUPPORT_TICKETS = 2;

export interface DailyChallengeSpec {
  id: string;
  title: string;
  description: string;
  targetType: 'merges' | 'combo' | 'score';
  targetValue: number;
  rewardCoins: number;
  rewardScore: number;
  rewardShakes: number;
}

const DAILY_CHALLENGE_TEMPLATES: Omit<DailyChallengeSpec, 'id'>[] = [
  {
    title: 'Tantangan Kilat: 14 Gabungan',
    description: 'Lakukan 14 gabungan gadget dalam 1 sesi main',
    targetType: 'merges',
    targetValue: 14,
    rewardCoins: 35,
    rewardScore: 150,
    rewardShakes: 1,
  },
  {
    title: 'Tantangan Kilat: Reaksi Berantai',
    description: 'Cetak minimal Kombo x3 dalam permainan',
    targetType: 'combo',
    targetValue: 3,
    rewardCoins: 40,
    rewardScore: 180,
    rewardShakes: 1,
  },
  {
    title: 'Tantangan Kilat: Kolektor 700 Poin',
    description: 'Kumpulkan minimal 700 poin dalam 1 ronde',
    targetType: 'score',
    targetValue: 700,
    rewardCoins: 35,
    rewardScore: 150,
    rewardShakes: 1,
  },
];

export function getDailyChallengeForDate(dateKey: string): DailyChallengeSpec {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 9973;
  }
  const tpl = DAILY_CHALLENGE_TEMPLATES[hash % DAILY_CHALLENGE_TEMPLATES.length];
  return {
    id: `dc_${dateKey}`,
    ...tpl,
  };
}

