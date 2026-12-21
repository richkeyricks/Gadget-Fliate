import {
  Compass,
  Crown,
  Gift,
  Lock,
  Play,
  Shield,
  Sparkles,
  Ticket,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  ADVENTURE_HEROES,
  GRAND_BONUS_CONSTANTS,
  getAdventureHero,
} from '../game/adventureHeroes';
import { soundEngine } from '../game/audio';
import { GoldenHourStatus } from '../game/goldenHour';
import { FruitAvatar } from './FruitAvatar';

interface GrandBonusHangarModalProps {
  open: boolean;
  onClose: () => void;
  grandBonusTickets: number;
  grandBonusEnergy: number;
  unlockedTiers: number[];
  selectedHeroTier: number;
  bestAdventureScore: number;
  adventureBossDefeated: number;
  goldenHour: GoldenHourStatus;
  onSelectHeroTier: (tier: number) => void;
  onLaunchAdventure: (heroTier: number) => void;
}

export function GrandBonusHangarModal({
  open,
  onClose,
  grandBonusTickets,
  grandBonusEnergy,
  unlockedTiers,
  selectedHeroTier,
  bestAdventureScore,
  adventureBossDefeated,
  goldenHour,
  onSelectHeroTier,
  onLaunchAdventure,
}: GrandBonusHangarModalProps) {
  if (!open) return null;

  const activeHero = getAdventureHero(
    unlockedTiers.includes(selectedHeroTier) ? selectedHeroTier : unlockedTiers[0] || 1
  );
  const canLaunch = grandBonusTickets > 0;
  const energyPct = Math.min(
    100,
    Math.round((grandBonusEnergy / GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Hangar Kota 3D Grand Bonus"
    >
      <div className="arcade-panel rounded-3xl w-full max-w-[430px] max-h-[90dvh] flex flex-col overflow-hidden animate-pop-bounce">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-extrabold leading-tight truncate">
                Kota 3D · Grand Bonus
              </h2>
              <p className="text-[11px] font-semibold text-sky-100 truncate">
                Mode Petualangan Konsol Orang Ketiga
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              onClose();
            }}
            aria-label="Tutup Hangar"
            className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3">
          {/* Golden Hour (Jam Emas 2x) Banner */}
          <div
            className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between gap-2 ${
              goldenHour.active
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 border-amber-700 text-stone-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="min-w-0">
              <p className="text-[11px] font-black leading-tight">
                {goldenHour.active
                  ? `JAM EMAS AKTIF: ${goldenHour.label.toUpperCase()}!`
                  : `Event Jam Emas (${goldenHour.label})`}
              </p>
              <p className="text-[10px] font-semibold opacity-90 truncate">
                {goldenHour.active
                  ? 'Koin 2x lipat + 2 Peti Shopee Emas tambahan!'
                  : `Koin 2x & Peti Emas · ${goldenHour.scheduleSummary}`}
              </p>
            </div>
            <span
              className={`px-2 py-1 rounded-xl text-[10px] font-black tabular-nums shrink-0 ${
                goldenHour.active
                  ? 'bg-stone-950 text-amber-300'
                  : 'bg-amber-200 text-amber-900'
              }`}
            >
              {goldenHour.active ? `Sisa ${goldenHour.countdownText}` : goldenHour.countdownText}
            </span>
          </div>

          {/* Ticket & Energy Bar */}
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-orange-600 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-black text-stone-900 tabular-nums">
                    {grandBonusTickets} Tiket Grand Bonus
                  </p>
                  <p className="text-[10px] font-semibold text-stone-600">
                    1 Tiket = 95 detik jelajah Kota 3D + Boss
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-stone-500 flex items-center gap-1 justify-end">
                  <Trophy className="w-3 h-3 text-amber-500" aria-hidden="true" />
                  <span>Rekor 3D</span>
                </p>
                <p className="text-xs font-black text-orange-600 tabular-nums">
                  {bestAdventureScore.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-extrabold text-sky-800">
                <span>Energi Tiket Berikutnya</span>
                <span className="tabular-nums">
                  {grandBonusEnergy}/{GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET} ({energyPct}%)
                </span>
              </div>
              <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-500 rounded-full transition-all duration-300"
                  style={{ width: `${energyPct}%` }}
                />
              </div>
              <p className="text-[10px] font-semibold text-stone-600">
                Dapat tiket dari <strong>gabung gadget / kombo</strong> atau buka{' '}
                <strong>Peti Harta Shopee</strong> (+1 Tiket instan!).
              </p>
            </div>
          </div>

          {/* Selected Hero Showcase Card */}
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 p-3 flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-amber-200 flex items-center justify-center shrink-0 shadow-xs">
              <FruitAvatar tierLevel={activeHero.tier} size={52} happy />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-display text-sm font-extrabold text-stone-900 truncate">
                  {activeHero.name}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-orange-500 text-white text-[9px] font-black shrink-0">
                  {activeHero.roleTitle}
                </span>
              </div>
              <p className="text-[10px] font-bold text-orange-700 truncate">
                {activeHero.traitLabel}
              </p>
              <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold text-stone-700 pt-0.5 tabular-nums">
                <span className="inline-flex items-center gap-0.5">
                  <Zap className="w-3 h-3 text-amber-500" aria-hidden="true" />
                  <span>{activeHero.blasterDamage} DMG</span>
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Shield className="w-3 h-3 text-sky-500" aria-hidden="true" />
                  <span>{activeHero.maxHp} HP</span>
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Crown className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                  <span>x{activeHero.coinMultiplier.toFixed(2)} Koin</span>
                </span>
              </div>
            </div>
          </div>

          {/* Unlocked GadgetFliate Hero Grid */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-stone-800">
                Pilih Karakter GadgetAffiliate ({unlockedTiers.length}/11 Terbuka)
              </p>
              {adventureBossDefeated > 0 && (
                <span className="text-[10px] font-extrabold text-purple-700">
                  Boss: {adventureBossDefeated}x
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ADVENTURE_HEROES.map((h) => {
                const isUnlocked = unlockedTiers.includes(h.tier);
                const isSelected = activeHero.tier === h.tier;
                return (
                  <button
                    key={h.tier}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      soundEngine.playButton();
                      onSelectHeroTier(h.tier);
                    }}
                    className={`relative rounded-xl p-1.5 border-2 flex flex-col items-center gap-0.5 transition-all ${
                      isSelected
                        ? 'bg-amber-100 border-orange-500 shadow-xs cursor-pointer'
                        : isUnlocked
                          ? 'bg-white hover:bg-sky-50 border-stone-200 cursor-pointer'
                          : 'bg-stone-100 border-stone-200 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <FruitAvatar tierLevel={h.tier} size={34} happy={isSelected} />
                    <span className="text-[9px] font-extrabold text-stone-800 max-w-full truncate">
                      {h.name.split(' ')[0]}
                    </span>
                    {!isUnlocked && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-stone-700 text-white flex items-center justify-center">
                        <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* What's Inside the 3D City */}
          <div className="rounded-xl bg-purple-50 border border-purple-200 p-2.5 flex items-start gap-2 text-[10px] font-semibold text-purple-900">
            <Gift className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Misi Kota 3D:</strong> Tekan <strong>3 Tombol Kota</strong> untuk
              menghancurkan perisai Mega Drone, buru <strong>Peti Shopee 3D</strong>, dan bawa pulang{' '}
              <strong>Poin 1 Juta, Koin, Bom, Kilat &amp; Guncang</strong>!
            </p>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-3 bg-amber-50/70 border-t border-amber-200 shrink-0 space-y-1.5">
          {canLaunch ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playFeverStart();
                onLaunchAdventure(activeHero.tier);
              }}
              className="arcade-btn arcade-btn-orange w-full min-h-[50px] px-5 py-2 rounded-2xl font-display text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>TERJUN KE KOTA 3D! (1 Tiket)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                onClose();
              }}
              className="arcade-btn arcade-btn-sky w-full min-h-[48px] px-5 py-2 rounded-2xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Main Mode 2D &amp; Isi Energi Tiket</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
