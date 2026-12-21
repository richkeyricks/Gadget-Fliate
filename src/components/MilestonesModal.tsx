import { User } from 'firebase/auth';
import {
  Award,
  CheckCircle2,
  Crown,
  ExternalLink,
  Gift,
  ImageDown,
  Lock,
  LogIn,
  Sparkles,
  Tag,
  Trophy,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { saveHallOfFameEntry, signInWithGoogle } from '../firebase';
import { soundEngine } from '../game/audio';
import { getFruitTier } from '../game/fruits';
import {
  SCORE_MILESTONE_TIERS,
  ScoreMilestoneTier,
  getMilestoneProgress,
  resolveMilestoneShopeeLink,
  shareOrDownloadMilestoneCertificate,
} from '../game/milestones';
import { HallOfFameEntry } from '../game/types';
import { FruitAvatar } from './FruitAvatar';
import { GameHubModal } from './GameHubModal';

interface MilestonesModalProps {
  open: boolean;
  onClose: () => void;
  lifetimePoints: number;
  claimedMilestoneTiers: number[];
  maxTierUnlocked: number;
  referralCode: string;
  currentUser: User | null;
  hallOfFameEntries: HallOfFameEntry[];
  hallLoading: boolean;
  hallError: string | null;
  onClaimTier: (spec: ScoreMilestoneTier) => void;
}

export function MilestonesModal({
  open,
  onClose,
  lifetimePoints,
  claimedMilestoneTiers,
  maxTierUnlocked,
  referralCode,
  currentUser,
  hallOfFameEntries,
  hallLoading,
  hallError,
  onClaimTier,
}: MilestonesModalProps) {
  const [activeTab, setActiveTab] = useState<'ladder' | 'hof'>('ladder');
  const [notice, setNotice] = useState<string | null>(null);
  const [certBusyTier, setCertBusyTier] = useState<number | null>(null);

  // Hall of Fame editor state (unlocked at 1,000,000 lifetime points)
  const myHofEntry = currentUser
    ? hallOfFameEntries.find((e) => e.userId === currentUser.uid) ?? null
    : null;
  const [playerName, setPlayerName] = useState('');
  const [shopName, setShopName] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoUrl, setPromoUrl] = useState('');
  const [hofBusy, setHofBusy] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [hofMessage, setHofMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setNotice(null);
      setHofMessage(null);
    }
  }, [open]);

  useEffect(() => {
    if (myHofEntry) {
      setPlayerName(myHofEntry.playerName);
      setShopName(myHofEntry.shopName);
      setPromoTitle(myHofEntry.promoTitle);
      setPromoUrl(myHofEntry.promoUrl);
    } else if (currentUser) {
      setPlayerName((prev) => prev || currentUser.displayName || 'Legenda Gadget');
    }
  }, [myHofEntry, currentUser]);

  const progress = getMilestoneProgress(lifetimePoints, claimedMilestoneTiers);
  const claimedSet = new Set(claimedMilestoneTiers);
  const reachedMillion = lifetimePoints >= 1_000_000;

  const handleClaimClick = (spec: ScoreMilestoneTier) => {
    soundEngine.unlock();
    soundEngine.playVipUnlock();
    onClaimTier(spec);
    setNotice(
      `Selamat! Hadiah Tingkat ${spec.tier} (${spec.title}) cair: +${spec.rewardCoins} Koin & Akses Promo Shopee Terbuka!`
    );
  };

  const handleDownloadCertificate = async (spec: ScoreMilestoneTier) => {
    soundEngine.unlock();
    soundEngine.playButton();
    setCertBusyTier(spec.tier);
    try {
      const displayName =
        playerName.trim() || currentUser?.displayName || 'Juara GadgetAffiliate';
      const result = await shareOrDownloadMilestoneCertificate({
        tier: spec,
        playerName: displayName,
        lifetimePoints,
        referralCode,
      });
      setNotice(
        result === 'shared'
          ? `Sertifikat Tingkat ${spec.tier} siap dibagikan!`
          : `Sertifikat Tingkat ${spec.tier} (PNG) tersimpan ke perangkat!`
      );
    } catch {
      setNotice('Gagal membuat gambar sertifikat PNG.');
    } finally {
      setCertBusyTier(null);
    }
  };

  const handleSignInForHof = async () => {
    soundEngine.playButton();
    setAuthBusy(true);
    setHofMessage(null);
    try {
      await signInWithGoogle();
    } catch {
      setHofMessage('Gagal masuk dengan Google. Silakan coba lagi.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveHallOfFame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !reachedMillion) return;

    const trimmedUrl = promoUrl.trim();
    if (trimmedUrl && !trimmedUrl.startsWith('https://')) {
      setHofMessage('Link toko/produk Shopee wajib diawali dengan https://');
      return;
    }

    soundEngine.playButton();
    setHofBusy(true);
    setHofMessage(null);
    try {
      await saveHallOfFameEntry(currentUser, {
        playerName: playerName || currentUser.displayName || 'Legenda 1 Juta',
        lifetimePoints,
        maxTier: maxTierUnlocked,
        shopName,
        promoTitle,
        promoUrl: trimmedUrl,
      });
      soundEngine.playVipUnlock();
      setHofMessage('Profil & link promosimu resmi terpampang di Hall of Fame 1 Juta!');
    } catch {
      setHofMessage('Gagal menyimpan ke Hall of Fame. Coba lagi sebentar.');
    } finally {
      setHofBusy(false);
    }
  };

  return (
    <GameHubModal
      open={open}
      onClose={onClose}
      title="Tangga Hadiah 100K – 1 Juta"
      subtitle="Kumpulkan poin bermain, klaim voucher Shopee & Hall of Fame!"
      accent="amber"
      icon={<Crown className="w-5 h-5 text-white" aria-hidden="true" />}
    >
      <div className="space-y-3.5">
        {/* Progress Overview Card */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-amber-400/50 p-4 text-white space-y-2.5 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-amber-300">
                Total Akumulasi Poin Bermain
              </p>
              <p className="font-display text-2xl font-extrabold text-white tabular-nums leading-tight">
                {progress.lifetimePoints.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold text-sky-300">Tingkat Saat Ini</p>
              <p className="font-display text-lg font-extrabold text-amber-300 tabular-nums">
                Lv. {progress.currentUnlockedTier} / 10
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-200 tabular-nums">
              <span>
                {progress.nextTierSpec
                  ? `Menuju Lv. ${progress.nextTierSpec.tier} (${progress.nextTierSpec.targetPoints.toLocaleString('id-ID')})`
                  : 'Semua 10 Tingkatan (1.000.000 Poin) Tuntas!'}
              </span>
              <span>
                {progress.nextTierSpec
                  ? `Kurang ${progress.pointsToNextTier.toLocaleString('id-ID')}`
                  : '100%'}
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 rounded-full transition-all duration-300"
                style={{ width: `${progress.progressInStepPct}%` }}
              />
            </div>
          </div>

          <div className="pt-1 border-t border-white/10 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-amber-100 tabular-nums">
            <span>Skor Awal Ronde: +{progress.starterScoreBonus}</span>
            <span aria-hidden="true" className="text-white/40">·</span>
            <span>Slot Link Top 10 Ekstra: +{progress.extraTop10Slots}</span>
          </div>
        </div>

        {/* Clean Segmented Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setActiveTab('ladder');
            }}
            className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'ladder'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
            <span>
              Peta 10 Tingkatan
              {progress.claimableTiers.length > 0 ? ` (${progress.claimableTiers.length})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setActiveTab('hof');
            }}
            className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'hof'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Hall of Fame 1 Juta</span>
          </button>
        </div>

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-3 py-2 text-xs font-extrabold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {activeTab === 'ladder' ? (
          <div className="space-y-2.5">
            {SCORE_MILESTONE_TIERS.map((spec) => {
              const isReached = lifetimePoints >= spec.targetPoints;
              const isClaimed = claimedSet.has(spec.tier);
              const isReadyToClaim = isReached && !isClaimed;
              const isTop = spec.tier === 10;

              const rewardBits = [
                `+${spec.rewardCoins} Koin`,
                spec.rewardBombs > 0 ? `+${spec.rewardBombs} Bom` : null,
                spec.rewardZaps > 0 ? `+${spec.rewardZaps} Kilat` : null,
                spec.rewardShakes > 0 ? `+${spec.rewardShakes} Guncang` : null,
                spec.starterScoreBonus > 0 ? `Starter +${spec.starterScoreBonus}` : null,
                spec.extraTop10Slots > 0 ? `+${spec.extraTop10Slots} Slot Top 10` : null,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <div
                  key={spec.tier}
                  className={`rounded-2xl border-2 p-3.5 space-y-2.5 transition-colors ${
                    isReadyToClaim
                      ? 'bg-amber-50 border-amber-400 shadow-sm'
                      : isClaimed
                        ? isTop
                          ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-orange-300'
                          : 'bg-white border-emerald-300'
                        : 'bg-stone-50/90 border-stone-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-xs font-black tabular-nums ${
                            isTop ? 'text-orange-600' : 'text-sky-700'
                          }`}
                        >
                          Tingkat {spec.tier}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">·</span>
                        <span className="font-display text-sm font-extrabold text-stone-900">
                          {spec.title}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-orange-600 tabular-nums mt-0.5">
                        Target: {spec.targetPoints.toLocaleString('id-ID')} Poin
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Terbuka</span>
                        </span>
                      ) : isReadyToClaim ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-orange-600 animate-pulse">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Siap Klaim!</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-400 tabular-nums">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>
                            -{(spec.targetPoints - lifetimePoints).toLocaleString('id-ID')}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Zero-Cost High-Value Shopee Promo Pack */}
                  <div className="rounded-xl bg-white/90 border border-stone-200 p-2.5 space-y-1">
                    <p className="text-xs font-extrabold text-stone-900 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-orange-500 shrink-0" aria-hidden="true" />
                      <span>{spec.promoPackTitle}</span>
                    </p>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {spec.promoPackDesc}
                    </p>
                    <p className="text-[11px] font-bold text-emerald-700 pt-0.5">
                      Bonus: {rewardBits}
                    </p>
                  </div>

                  {/* Actions */}
                  {isReadyToClaim && (
                    <button
                      type="button"
                      onClick={() => handleClaimClick(spec)}
                      className="arcade-btn arcade-btn-amber w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Gift className="w-4 h-4" aria-hidden="true" />
                      <span>Klaim Hadiah Tingkat {spec.tier}</span>
                    </button>
                  )}

                  {isClaimed && (
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={resolveMilestoneShopeeLink(spec)}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="arcade-btn arcade-btn-orange flex-1 min-w-[150px] min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Buka Promo Shopee</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>

                      {spec.hasCertificate && (
                        <button
                          type="button"
                          disabled={certBusyTier === spec.tier}
                          onClick={() => handleDownloadCertificate(spec)}
                          className="arcade-btn arcade-btn-sky min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {certBusyTier === spec.tier ? 'Membuat...' : 'Sertifikat PNG'}
                          </span>
                        </button>
                      )}

                      {spec.hasHallOfFame && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playButton();
                            setActiveTab('hof');
                          }}
                          className="arcade-btn arcade-btn-purple min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hall of Fame</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Hall of Fame Showcase Info + Registration */}
            {reachedMillion ? (
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-3.5 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-orange-600 shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-stone-900">
                      Selamat, Kamu Legenda 1 Juta!
                    </h3>
                    <p className="text-[11px] text-stone-600">
                      Pasang nama toko &amp; link produk Shopee andalanmu agar tampil abadi di sini.
                    </p>
                  </div>
                </div>

                {!currentUser ? (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSignInForHof}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {authBusy ? 'Menghubungkan...' : 'Masuk Google untuk Tampil di Hall of Fame'}
                    </span>
                  </button>
                ) : (
                  <form onSubmit={handleSaveHallOfFame} className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Nama Legenda (maks. 32)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={32}
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Nama kerenmu"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Nama Toko / Akun Shopee (maks. 40)
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder="Contoh: Toko Gadget Juara"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Judul Promo Andalan (maks. 60)
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={promoTitle}
                        onChange={(e) => setPromoTitle(e.target.value)}
                        placeholder="Contoh: Diskon TWS & Aksesoris Gaming!"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Link Produk / Toko Shopee HTTPS
                      </label>
                      <input
                        type="url"
                        maxLength={300}
                        value={promoUrl}
                        onChange={(e) => setPromoUrl(e.target.value)}
                        placeholder="https://s.shopee.co.id/..."
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-900"
                      />
                    </div>

                    {hofMessage && (
                      <p className="text-[11px] font-extrabold text-emerald-700">
                        {hofMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={hofBusy}
                      className="arcade-btn arcade-btn-orange w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-black cursor-pointer"
                    >
                      {hofBusy ? 'Menyimpan...' : 'Tampilkan di Hall of Fame 1 Juta'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-center space-y-1">
                <p className="font-display text-sm font-extrabold text-stone-900">
                  Syarat Hall of Fame: 1.000.000 Total Poin
                </p>
                <p className="text-xs text-stone-600 tabular-nums">
                  Kamu perlu{' '}
                  <strong className="text-orange-600">
                    {(1_000_000 - lifetimePoints).toLocaleString('id-ID')} poin
                  </strong>{' '}
                  lagi untuk mengukir namamu &amp; memasang link Shopee abadi di sini!
                </p>
              </div>
            )}

            {/* Hall of Fame Public List */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-extrabold text-stone-900">
                  Daftar Legenda 1 Juta Poin
                </h3>
                <span className="text-[11px] font-bold text-stone-500 tabular-nums">
                  {hallOfFameEntries.length} Legenda
                </span>
              </div>

              {hallLoading ? (
                <div className="p-6 text-center text-xs text-stone-500">
                  Memuat panggung Hall of Fame...
                </div>
              ) : hallError ? (
                <div className="p-6 text-center text-xs text-red-600">{hallError}</div>
              ) : hallOfFameEntries.length === 0 ? (
                <div className="p-6 text-center space-y-1">
                  <p className="font-display text-sm font-bold text-stone-800">
                    Kursi #1 Hall of Fame Masih Kosong!
                  </p>
                  <p className="text-xs text-stone-500">
                    Jadilah pemain pertama yang menembus 1.000.000 akumulasi poin &amp; abadikan link tokomu di sini.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {hallOfFameEntries.map((entry, idx) => {
                    const tier = getFruitTier(entry.maxTier);
                    const isMe = currentUser?.uid === entry.userId;
                    return (
                      <div key={entry.userId} className="p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 font-display text-sm font-extrabold text-amber-600 tabular-nums shrink-0">
                              #{idx + 1}
                            </span>
                            <FruitAvatar tierLevel={tier.level} size={36} happy />
                            <div className="min-w-0">
                              <p className="font-display text-xs font-extrabold text-stone-900 truncate">
                                {entry.playerName} {isMe ? '(Kamu)' : ''}
                              </p>
                              <p className="text-[10px] font-semibold text-stone-500 truncate">
                                {entry.shopName || 'Legenda GadgetAffiliate'} · {tier.name}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-display text-sm font-extrabold text-orange-600 tabular-nums">
                              {entry.lifetimePoints.toLocaleString('id-ID')}
                            </p>
                            <p className="text-[9px] font-bold text-stone-400">Total Poin</p>
                          </div>
                        </div>

                        {(entry.promoTitle || entry.promoUrl) && (
                          <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2 flex items-center justify-between gap-2">
                            <p className="text-[11px] font-bold text-stone-800 truncate">
                              {entry.promoTitle || 'Rekomendasi Produk Legenda 1 Juta'}
                            </p>
                            {entry.promoUrl && (
                              <a
                                href={entry.promoUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                              >
                                <span>Kunjungi</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </GameHubModal>
  );
}
