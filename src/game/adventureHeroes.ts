import { FRUIT_TIERS } from './fruits';

export interface AdventureHeroSpec {
  tier: number;
  name: string;
  roleTitle: string;
  speed: number;
  jumpForce: number;
  dashSpeed: number;
  blasterDamage: number;
  fireCooldownSec: number;
  maxHp: number;
  coinMultiplier: number;
  primaryColor: string;
  highlightColor: string;
  accentColor: string;
  visorColor: string;
  traitLabel: string;
}

export const GRAND_BONUS_CONSTANTS = {
  ENERGY_PER_TICKET: 100,
  ROUND_DURATION_SEC: 95,
  TOTAL_CONSOLE_BUTTONS: 3,
  MIN_MERGE_ENERGY: 8,
  COMBO_BONUS_ENERGY: 3,
  MAX_TICKETS: 99,
};

const ROLE_OVERRIDES: Record<
  number,
  {
    roleTitle: string;
    speed: number;
    jumpForce: number;
    blasterDamage: number;
    fireCooldownSec: number;
    maxHp: number;
    coinMultiplier: number;
    visorColor: string;
    traitLabel: string;
  }
> = {
  1: {
    roleTitle: 'Scout Kilat',
    speed: 11.2,
    jumpForce: 11.2,
    blasterDamage: 16,
    fireCooldownSec: 0.17,
    maxHp: 90,
    coinMultiplier: 1.0,
    visorColor: '#0EA5E9',
    traitLabel: 'Lari & tembak super lincah',
  },
  2: {
    roleTitle: 'Penembak Presisi',
    speed: 10.6,
    jumpForce: 10.8,
    blasterDamage: 20,
    fireCooldownSec: 0.16,
    maxHp: 95,
    coinMultiplier: 1.05,
    visorColor: '#8B5CF6',
    traitLabel: 'Tembakan cepat akurat',
  },
  3: {
    roleTitle: 'Pelari Waktu',
    speed: 11.6,
    jumpForce: 11.4,
    blasterDamage: 18,
    fireCooldownSec: 0.16,
    maxHp: 100,
    coinMultiplier: 1.1,
    visorColor: '#F43F5E',
    traitLabel: 'Kecepatan & lompatan tertinggi',
  },
  4: {
    roleTitle: 'Pro Gamer',
    speed: 10.4,
    jumpForce: 11.0,
    blasterDamage: 24,
    fireCooldownSec: 0.17,
    maxHp: 105,
    coinMultiplier: 1.12,
    visorColor: '#F97316',
    traitLabel: 'Daya serang seimbang',
  },
  5: {
    roleTitle: 'Striker 5G',
    speed: 10.8,
    jumpForce: 11.0,
    blasterDamage: 28,
    fireCooldownSec: 0.15,
    maxHp: 115,
    coinMultiplier: 1.15,
    visorColor: '#E11D48',
    traitLabel: 'Overclock blaster tinggi',
  },
  6: {
    roleTitle: 'Turbo Pusaran',
    speed: 10.0,
    jumpForce: 10.6,
    blasterDamage: 26,
    fireCooldownSec: 0.17,
    maxHp: 120,
    coinMultiplier: 1.2,
    visorColor: '#10B981',
    traitLabel: 'Ketahanan & koin ekstra',
  },
  7: {
    roleTitle: 'Penjaga Emas',
    speed: 9.8,
    jumpForce: 10.5,
    blasterDamage: 27,
    fireCooldownSec: 0.18,
    maxHp: 130,
    coinMultiplier: 1.25,
    visorColor: '#EAB308',
    traitLabel: 'Perisai tebal & panen koin',
  },
  8: {
    roleTitle: 'Taktisi Stylus',
    speed: 10.4,
    jumpForce: 11.0,
    blasterDamage: 30,
    fireCooldownSec: 0.16,
    maxHp: 125,
    coinMultiplier: 1.25,
    visorColor: '#2563EB',
    traitLabel: 'Laser tajam jarak jauh',
  },
  9: {
    roleTitle: 'Kapten Layar 4K',
    speed: 10.0,
    jumpForce: 10.8,
    blasterDamage: 34,
    fireCooldownSec: 0.16,
    maxHp: 135,
    coinMultiplier: 1.3,
    visorColor: '#6366F1',
    traitLabel: 'Tembakan plasma super lebar',
  },
  10: {
    roleTitle: 'Titan RGB',
    speed: 10.5,
    jumpForce: 11.2,
    blasterDamage: 38,
    fireCooldownSec: 0.14,
    maxHp: 145,
    coinMultiplier: 1.4,
    visorColor: '#F97316',
    traitLabel: 'Mode turbo damage brutal',
  },
  11: {
    roleTitle: 'Raja Smart Home',
    speed: 10.2,
    jumpForce: 11.4,
    blasterDamage: 42,
    fireCooldownSec: 0.14,
    maxHp: 165,
    coinMultiplier: 1.5,
    visorColor: '#22C55E',
    traitLabel: 'Status Legenda +50% Koin!',
  },
};

export const ADVENTURE_HEROES: AdventureHeroSpec[] = FRUIT_TIERS.map((tier) => {
  const ov = ROLE_OVERRIDES[tier.level] ?? ROLE_OVERRIDES[1];
  return {
    tier: tier.level,
    name: tier.name,
    roleTitle: ov.roleTitle,
    speed: ov.speed,
    jumpForce: ov.jumpForce,
    dashSpeed: ov.speed * 2.2,
    blasterDamage: ov.blasterDamage,
    fireCooldownSec: ov.fireCooldownSec,
    maxHp: ov.maxHp,
    coinMultiplier: ov.coinMultiplier,
    primaryColor: tier.colorPrimary,
    highlightColor: tier.colorHighlight,
    accentColor: tier.accentColor,
    visorColor: ov.visorColor,
    traitLabel: ov.traitLabel,
  };
});

export function getAdventureHero(tierLevel: number): AdventureHeroSpec {
  const idx = Math.max(0, Math.min(ADVENTURE_HEROES.length - 1, Math.floor(tierLevel) - 1));
  return ADVENTURE_HEROES[idx];
}

export function calcMergeGrandBonusEnergy(newTier: number, combo: number): number {
  const base = GRAND_BONUS_CONSTANTS.MIN_MERGE_ENERGY + Math.floor(newTier / 2);
  const comboBonus = Math.max(0, combo - 1) * GRAND_BONUS_CONSTANTS.COMBO_BONUS_ENERGY;
  return Math.min(28, base + comboBonus);
}
