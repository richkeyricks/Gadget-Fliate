import { Award, ExternalLink, Lock, ShoppingBag, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../game/audio';
import { FRUIT_TIERS, MILESTONE_BADGES, getFruitTier } from '../game/fruits';
import { buildShopeeAffiliateUrl } from '../game/shopee';
import { BadgeId, ItemCategory } from '../game/types';
import { FruitAvatar } from './FruitAvatar';

interface StickerAlbumProps {
  unlockedTiers: number[];
  unlockedBadges: BadgeId[];
  onBackToPlay: () => void;
  inModal?: boolean;
}

type CategoryFilter = 'Semua' | ItemCategory;

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'HP & Gadget',
  'Alat Gaming',
  'TV & Hiburan',
  'PC & Komputer',
  'Elektronik Rumah',
];

export function StickerAlbum({
  unlockedTiers,
  unlockedBadges,
  onBackToPlay,
  inModal = false,
}: StickerAlbumProps) {
  const [hoppingTier, setHoppingTier] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Semua');

  const handleStickerClick = (level: number, pitchHz: number, unlocked: boolean) => {
    if (!unlocked) return;
    soundEngine.unlock();
    soundEngine.playStickerVoice(pitchHz);
    setHoppingTier(level);
    window.setTimeout(() => {
      setHoppingTier((curr) => (curr === level ? null : curr));
    }, 380);
  };

  const visibleTiers =
    selectedCategory === 'Semua'
      ? FRUIT_TIERS
      : FRUIT_TIERS.filter((t) => t.category === selectedCategory);

  return (
    <section
      aria-label="Koleksi Gadget dan Rekomendasi Shopee"
      className={inModal ? 'space-y-4' : 'px-3.5 py-4 space-y-6'}
    >
      <div className="space-y-2">
        {!inModal && (
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-xl font-extrabold text-stone-900">
              Koleksi &amp; Shopee
            </h1>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                onBackToPlay();
              }}
              className="arcade-btn arcade-btn-orange min-h-[38px] px-3.5 py-1.5 rounded-xl font-display font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Main Game
            </button>
          </div>
        )}
        <p className="text-xs text-stone-600">
          Ketuk karakter terbuka untuk suaranya atau cek produk di Shopee Technolog. Terkumpul{' '}
          <span className="font-bold text-stone-900 tabular-nums">
            {unlockedTiers.length}/{FRUIT_TIERS.length}
          </span>{' '}
          perangkat &amp;{' '}
          <span className="font-bold text-stone-900 tabular-nums">
            {unlockedBadges.length}/{MILESTONE_BADGES.length}
          </span>{' '}
          lencana.
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setSelectedCategory(cat);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 11 Gadget & Electronics Stickers */}
      <div>
        <h2 className="font-display text-base font-bold text-stone-900 mb-3">
          Koleksi Perangkat &amp; Elektronik
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {visibleTiers.map((tier) => {
            const isUnlocked = unlockedTiers.includes(tier.level);
            const prevTier = tier.level > 1 ? getFruitTier(tier.level - 1) : null;
            const isHopping = hoppingTier === tier.level;
            const shopeeUrl = buildShopeeAffiliateUrl(
              tier.shopeeKeyword,
              `stiker_tk${tier.level}`
            );

            return (
              <div
                key={tier.level}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-transform duration-150 ${
                  isUnlocked
                    ? 'bg-white border-stone-200'
                    : 'bg-stone-50 border-stone-200/80 opacity-90'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => handleStickerClick(tier.level, tier.pitchHz, isUnlocked)}
                    disabled={!isUnlocked}
                    className={`w-full text-left flex items-start justify-between gap-3 ${
                      isUnlocked ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className={isHopping ? 'animate-sticker-hop' : ''}>
                      <FruitAvatar
                        tierLevel={tier.level}
                        size={68}
                        locked={!isUnlocked}
                        happy={isHopping}
                      />
                    </div>
                    {isUnlocked ? (
                      <Volume2
                        className="w-4 h-4 text-orange-500 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="w-4 h-4 text-stone-400 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  <div className="mt-3">
                    <p className="text-xs font-medium text-stone-500 tabular-nums">
                      {tier.category} · Tingkat {tier.level}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-stone-900">
                      {isUnlocked ? tier.name : 'Perangkat Misteri'}
                    </h3>
                    <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                      {isUnlocked
                        ? tier.funFact
                        : prevTier
                          ? `Gabungkan dua ${prevTier.name} di dalam toples untuk membuka stiker ini.`
                          : 'Jatuhkan perangkat pertama di arena untuk membukanya.'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100">
                  <a
                    href={shopeeUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center justify-between w-full text-xs font-bold text-orange-600 hover:text-orange-700 py-1"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cek {tier.name} di Shopee</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestone Achievement Badges */}
      <div className="pt-2 border-t border-stone-200">
        <h2 className="font-display text-base font-bold text-stone-900 mb-3">
          Stiker Pencapaian Spesial
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {MILESTONE_BADGES.map((badge) => {
            const isUnlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 flex items-start gap-4 ${
                  isUnlocked
                    ? 'bg-white border-stone-200'
                    : 'bg-stone-50 border-stone-200/80 opacity-80'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isUnlocked ? `${badge.accentColor}1A` : '#E7E5E4',
                    color: isUnlocked ? badge.accentColor : '#78716C',
                  }}
                >
                  {isUnlocked ? (
                    <Award className="w-6 h-6" aria-hidden="true" />
                  ) : (
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-500">
                    {isUnlocked ? 'Sudah Terbuka' : 'Belum Terbuka'}
                  </p>
                  <h3 className="font-display text-base font-bold text-stone-900">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
