import { User } from 'firebase/auth';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Flame,
  Heart,
  History,
  LogIn,
  LogOut,
  Megaphone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import {
  fetchPreviousShopConfig,
  getMySupportCount,
  saveTop10AdAndShopSlot,
  saveWeeklyRookieAdSlot,
  signInWithGoogle,
  signOutGoogle,
  submitOnlineScore,
  submitWeeklyRookieScore,
} from '../firebase';
import { soundEngine } from '../game/audio';
import {
  FRUIT_TIERS,
  getFruitTier,
  getShowcaseBadgeLabel,
} from '../game/fruits';
import { getWibMidnightCountdown } from '../game/retention';
import {
  SHOPEE_FEATURED_ITEMS,
  clearCustomDirectGiftItems,
  getCustomDirectGiftRawText,
  getMaxShopProductsForRank,
  getTotalMixedGiftCatalogSize,
  getUniqueGiftsSeenCount,
  isDirectAffiliateShortOrTrackedUrl,
  loadCustomDirectGiftItems,
  resolveAffiliateLink,
  saveCustomDirectGiftLines,
} from '../game/shopee';
import {
  OnlineLeaderboardEntry,
  PlayerSaveData,
  ShopProductItem,
} from '../game/types';
import { formatMonthLabel } from '../game/week';
import { FruitAvatar } from './FruitAvatar';

interface RecordsBoardProps {
  saveData: PlayerSaveData;
  currentUser: User | null;
  authReady: boolean;
  currentMonthKey: string;
  previousMonthKey: string;
  currentWeekKey: string;
  top10Entries: OnlineLeaderboardEntry[];
  weeklyRookieEntries: OnlineLeaderboardEntry[];
  lastMonthEntries: OnlineLeaderboardEntry[];
  boardLoading: boolean;
  boardError: string | null;
  rookieLoading: boolean;
  rookieError: string | null;
  spotlightActive?: boolean;
  extraTop10Slots?: number;
  onBackToPlay: () => void;
  onOpenPlayStoreInfo: () => void;
  inModal?: boolean;
}

function formatIndonesianDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '-';
  }
}

export function RecordsBoard({
  saveData,
  currentUser,
  authReady,
  currentMonthKey,
  previousMonthKey,
  currentWeekKey,
  top10Entries,
  weeklyRookieEntries,
  lastMonthEntries,
  boardLoading,
  boardError,
  rookieLoading,
  rookieError,
  spotlightActive = false,
  extraTop10Slots = 0,
  onBackToPlay,
  onOpenPlayStoreInfo,
  inModal = false,
}: RecordsBoardProps) {
  const [boardView, setBoardView] = useState<'current' | 'rookie' | 'archive'>('current');
  const [authBusy, setAuthBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [flashCountdown, setFlashCountdown] = useState(() => getWibMidnightCountdown());
  const [supportStats, setSupportStats] = useState<{ count: number; capped: boolean }>({
    count: 0,
    capped: false,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setFlashCountdown(getWibMidnightCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setSupportStats({ count: 0, capped: false });
      return;
    }
    void getMySupportCount(currentUser.uid).then(setSupportStats);
  }, [currentUser]);

  const showcaseBadge = getShowcaseBadgeLabel(saveData.unlockedBadges);

  // Top 10 Ad + Affiliate Shop Editor state
  const [playerName, setPlayerName] = useState('');
  const [adTitle, setAdTitle] = useState('');
  const [adDescription, setAdDescription] = useState('');
  const [adUrl, setAdUrl] = useState('');
  const [shopName, setShopName] = useState('');
  const [affiliateId, setAffiliateId] = useState('');
  const [shopProducts, setShopProducts] = useState<ShopProductItem[]>([]);

  // New product draft row (direct affiliate/product link + promo label)
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdUrl, setNewProdUrl] = useState('');
  const [newProdPromo, setNewProdPromo] = useState('');
  const [newProdTier, setNewProdTier] = useState(5);

  // Bulk Direct Shopee Product Link Importer (up to 600 direct product pages)
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkRawText, setBulkRawText] = useState(() => getCustomDirectGiftRawText());
  const [customDirectCount, setCustomDirectCount] = useState(
    () => loadCustomDirectGiftItems().length
  );
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);

  const prefetchedPrevUidRef = useRef<string | null>(null);

  const myTopEntry = currentUser
    ? top10Entries.find((e) => e.userId === currentUser.uid) || null
    : null;

  const myRank = myTopEntry
    ? top10Entries.findIndex((e) => e.userId === currentUser?.uid) + 1
    : null;

  const myRookieEntry = currentUser
    ? weeklyRookieEntries.find((e) => e.userId === currentUser.uid) || null
    : null;

  const myRookieRank = myRookieEntry
    ? weeklyRookieEntries.findIndex((e) => e.userId === currentUser?.uid) + 1
    : null;

  const canEditSlot = Boolean(myTopEntry || myRookieEntry);
  const effectiveEntry = myTopEntry || myRookieEntry;

  const maxAllowedProducts = myRank
    ? getMaxShopProductsForRank(myRank, extraTop10Slots)
    : myRookieRank
      ? Math.max(1, 6 - myRookieRank)
      : 0;

  useEffect(() => {
    if (effectiveEntry) {
      setPlayerName(effectiveEntry.playerName);
      setAdTitle(effectiveEntry.adTitle);
      setAdDescription(effectiveEntry.adDescription);
      setAdUrl(effectiveEntry.adUrl);
      setShopName(effectiveEntry.shopName);
      setAffiliateId(effectiveEntry.affiliateId);
      setShopProducts(effectiveEntry.shopProducts || []);
    } else if (currentUser) {
      setPlayerName((prev) => prev || currentUser.displayName || 'Pemain Ceria');
    }
  }, [effectiveEntry, currentUser]);

  // Pre-fill returning champion's shop links from previous week on reset
  useEffect(() => {
    if (!currentUser || prefetchedPrevUidRef.current === currentUser.uid) return;
    if (
      myTopEntry &&
      (myTopEntry.shopProducts.length > 0 || myTopEntry.adTitle || myTopEntry.shopName)
    ) {
      prefetchedPrevUidRef.current = currentUser.uid;
      return;
    }

    prefetchedPrevUidRef.current = currentUser.uid;
    void fetchPreviousShopConfig(currentUser.uid, previousMonthKey).then((prev) => {
      if (!prev) return;
      if (prev.adTitle) setAdTitle((v) => v || prev.adTitle || '');
      if (prev.adDescription) setAdDescription((v) => v || prev.adDescription || '');
      if (prev.adUrl) setAdUrl((v) => v || prev.adUrl || '');
      if (prev.shopName) setShopName((v) => v || prev.shopName || '');
      if (prev.affiliateId) setAffiliateId((v) => v || prev.affiliateId || '');
      if (prev.shopProducts && prev.shopProducts.length > 0) {
        setShopProducts((curr) => (curr.length > 0 ? curr : prev.shopProducts || []));
      }
    });
  }, [currentUser, myTopEntry, previousMonthKey]);

  const highestEverTier =
    saveData.unlockedTiers.length > 0 ? Math.max(...saveData.unlockedTiers) : 1;

  const tenthBestScore = top10Entries.length >= 10 ? top10Entries[9].bestScore : 0;
  const localQualifiesForTop10 =
    top10Entries.length < 10 || saveData.bestScore >= tenthBestScore;

  const handleGoogleLogin = async () => {
    soundEngine.playButton();
    setAuthBusy(true);
    setFeedbackMsg(null);
    try {
      const user = await signInWithGoogle();
      if (user && saveData.bestScore > 0) {
        await submitOnlineScore(
          user,
          user.displayName || 'Pemain Ceria',
          saveData.bestScore,
          highestEverTier,
          saveData.totalMerges,
          showcaseBadge,
          spotlightActive
        );
        await submitWeeklyRookieScore(
          user,
          user.displayName || 'Pemain Ceria',
          saveData.bestScore,
          highestEverTier,
          saveData.totalMerges,
          showcaseBadge,
          spotlightActive
        );
        setFeedbackMsg('Berhasil masuk & menyinkronkan skor ke Top 10 & Liga Pemula!');
      }
    } catch {
      setFeedbackMsg('Gagal masuk dengan Google. Silakan coba lagi.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleLogout = async () => {
    soundEngine.playButton();
    setAuthBusy(true);
    try {
      await signOutGoogle();
      setFeedbackMsg(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSyncBestScore = async () => {
    if (!currentUser) return;
    soundEngine.playButton();
    setSyncBusy(true);
    setFeedbackMsg(null);
    try {
      await submitOnlineScore(
        currentUser,
        playerName || currentUser.displayName || 'Pemain Ceria',
        saveData.bestScore,
        highestEverTier,
        saveData.totalMerges,
        showcaseBadge,
        spotlightActive
      );
      await submitWeeklyRookieScore(
        currentUser,
        playerName || currentUser.displayName || 'Pemain Ceria',
        saveData.bestScore,
        highestEverTier,
        saveData.totalMerges,
        showcaseBadge,
        spotlightActive
      );
      setFeedbackMsg('Skor terbaikmu terkirim ke Top 10 Bulanan & Liga Pemula Mingguan!');
    } catch {
      setFeedbackMsg('Gagal mengirim skor online. Coba lagi sebentar.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleAddProduct = () => {
    if (shopProducts.length >= maxAllowedProducts) return;
    const title = newProdTitle.trim().slice(0, 60);
    const customUrl = newProdUrl.trim().slice(0, 300);
    const promoLabel = newProdPromo.trim().slice(0, 36);
    if (!title) {
      setFeedbackMsg('Isi nama produk terlebih dahulu (maks. 60 karakter).');
      return;
    }
    if (!customUrl.startsWith('https://') || customUrl.length < 10) {
      setFeedbackMsg(
        'Masukkan link produk atau link custom affiliate Shopee yang diawali https:// (minimal 10 karakter).'
      );
      return;
    }
    soundEngine.playButton();
    setShopProducts((prev) => [
      ...prev,
      { title, customUrl, tierLevel: newProdTier, promoLabel },
    ]);
    setNewProdTitle('');
    setNewProdUrl('');
    setNewProdPromo('');
    setFeedbackMsg(null);
  };

  const handleRemoveProduct = (index: number) => {
    soundEngine.playButton();
    setShopProducts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveAdAndShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !canEditSlot) return;

    const trimmedUrl = adUrl.trim();
    if (trimmedUrl && !trimmedUrl.startsWith('https://')) {
      setFeedbackMsg('Link iklan harus diawali dengan https:// agar aman untuk semua pemain.');
      return;
    }

    const trimmedAff = affiliateId.trim();
    if (trimmedAff && !/^[0-9]{4,20}$/.test(trimmedAff)) {
      setFeedbackMsg('ID Afiliasi Shopee harus berupa 4–20 digit angka (atau kosongkan jika belum ada).');
      return;
    }

    soundEngine.playButton();
    setAdBusy(true);
    setFeedbackMsg(null);
    try {
      const adPayload = {
        playerName: playerName || currentUser.displayName || 'Pemain Ceria',
        adTitle,
        adDescription,
        adUrl: trimmedUrl,
        shopName,
        affiliateId: trimmedAff,
        shopProducts: shopProducts.slice(0, maxAllowedProducts),
        badgeLabel: showcaseBadge,
        spotlightActive,
      };
      if (myTopEntry) {
        await saveTop10AdAndShopSlot(currentUser, adPayload);
      }
      if (myRookieEntry) {
        await saveWeeklyRookieAdSlot(currentUser, adPayload);
      }
      setFeedbackMsg(
        `Iklan & ${Math.min(shopProducts.length, maxAllowedProducts)} link produk promo milikmu langsung aktif di permainan & Papan Kota 3D!`
      );
    } catch {
      setFeedbackMsg('Gagal menyimpan iklan & produk. Periksa isian dan coba lagi.');
    } finally {
      setAdBusy(false);
    }
  };

  const displayedEntries =
    boardView === 'current'
      ? top10Entries
      : boardView === 'rookie'
        ? weeklyRookieEntries
        : lastMonthEntries;

  return (
    <section
      aria-label="Papan Juara Bulanan Top 10 dan Slot Afiliasi"
      className={inModal ? 'space-y-4' : 'px-3.5 py-4 space-y-6'}
    >
      <div className="space-y-2">
        {!inModal && (
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-xl font-extrabold text-stone-900">
              Juara Top 10 Bulanan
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
        <p className="text-xs text-stone-600 leading-relaxed">
          Reset tgl 1 pukul 00:00 WIB. Masuk <strong>Top 10</strong> untuk memajang hingga{' '}
          <strong>10 link produk Shopee afiliasimu</strong> di Etalase Juara, Peti Harta, &amp;
          Penyelamatan Toples seluruh pemain!
        </p>
      </div>

      {/* Flash Deal Juara #1 Spotlight */}
      {(() => {
        const champ = top10Entries[0];
        const champProd = champ?.shopProducts?.[0];
        const fallbackItem = SHOPEE_FEATURED_ITEMS[0];
        const dealUrl = champProd
          ? champProd.customUrl
          : champ?.adUrl || resolveAffiliateLink(fallbackItem, 'flash_juara1');
        return (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 p-4 text-white shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Flash Deal Juara #1</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-black/20 px-2 py-0.5 rounded-lg tabular-nums">
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>{flashCountdown}</span>
              </span>
            </div>
            <p className="font-display text-base font-extrabold leading-snug">
              {champ
                ? champProd?.title || champ.adTitle || `Rekomendasi Juara #1 ${champ.playerName}`
                : 'Slot Juara #1 Masih Terbuka!'}
            </p>
            <p className="text-xs text-orange-50">
              {champ
                ? `${champProd?.promoLabel || 'Penawaran Spesial Juara #1'} · oleh ${champ.playerName}`
                : 'Raih skor tertinggi bulan ini untuk memajang link promomu di panggung teratas!'}
            </p>
            <a
              href={dealUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-1 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-orange-600 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <span>{champ ? 'Cek Flash Deal #1' : 'Lihat Promo Unggulan'}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        );
      })()}

      {/* Account & Sync Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col gap-3">
        {!authReady ? (
          <p className="text-sm text-stone-500">Memeriksa status akun...</p>
        ) : currentUser ? (
          <>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-stone-500">
                Masuk sebagai {currentUser.displayName || currentUser.email}
              </p>
              <p className="font-display text-base font-bold text-stone-900">
                {myRank
                  ? `Peringkat bulan ini: #${myRank} · Kuota tampil ${maxAllowedProducts} produk Shopee di game!`
                  : localQualifiesForTop10 && saveData.bestScore > 0
                    ? 'Skormu cukup untuk masuk Top 10 bulan ini! Klik Kirim Skor sekarang.'
                    : `Skor terbaikmu: ${saveData.bestScore.toLocaleString('id-ID')} poin`}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-[10px] font-extrabold text-rose-700 tabular-nums">
                  <Heart className="w-3 h-3 fill-rose-500 text-rose-500" aria-hidden="true" />
                  <span>
                    Apresiasi Pemain: {supportStats.count}
                    {supportStats.capped ? '+' : ''}
                  </span>
                </span>
                {spotlightActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-400 text-[10px] font-extrabold text-amber-900">
                    <Crown className="w-3 h-3 text-amber-600" aria-hidden="true" />
                    <span>Spotlight Emas Aktif</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {saveData.bestScore > 0 && (
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={handleSyncBestScore}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {syncBusy
                      ? 'Mengirim...'
                      : `Kirim Skor (${saveData.bestScore.toLocaleString('id-ID')})`}
                  </span>
                </button>
              )}
              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleLogout}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <img
                src="/pwa-192x192.png"
                alt="Ikon GadgetAffiliate"
                className="w-12 h-12 rounded-2xl border border-amber-200 shrink-0 shadow-xs"
              />
              <div>
                <h2 className="font-display text-base font-bold text-stone-900">
                  Ikut Juara Bulanan &amp; Pasang Toko Shopee
                </h2>
                <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                  Masuk dengan Google untuk mencatat skor bulan ini dan membuka slot iklan + promo produk afiliasi Top 10.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleLogin}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{authBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
            </button>
          </>
        )}
      </div>

      {feedbackMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-5 py-3 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Top 10 / Weekly Rookie Ad + Affiliate Store & Hot Promo Builder */}
      {currentUser && canEditSlot && (
        <form
          onSubmit={handleSaveAdAndShop}
          className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 space-y-4"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-orange-600 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-stone-900 leading-snug">
                {myRank
                  ? `Pengaturan Iklan & Promo Juara #${myRank} (${formatMonthLabel(currentMonthKey)})`
                  : `Pengaturan Iklan Liga Pemula #${myRookieRank} (${currentWeekKey})`}
              </h2>
            </div>
            <span className="text-xs font-extrabold text-orange-700 tabular-nums">
              Kuota Produk Aktif: {Math.min(shopProducts.length, maxAllowedProducts)} / {maxAllowedProducts} item
              {extraTop10Slots > 0 ? ` (+${extraTop10Slots} slot bonus Tangga Hadiah)` : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Nama Pemain (maks. 32 karakter)
              </label>
              <input
                type="text"
                maxLength={32}
                required
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Nama kerenmu"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 focus:outline-2 focus:outline-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Nama Toko / Akun Shopee (maks. 40 karakter)
              </label>
              <input
                type="text"
                maxLength={40}
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Contoh: Technolog Official"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 focus:outline-2 focus:outline-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                ID Afiliasi Shopee (angka 4–20 digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={20}
                value={affiliateId}
                onChange={(e) => setAffiliateId(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Contoh: 11373231168"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 tabular-nums focus:outline-2 focus:outline-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Link Toko / Promo HTTPS (opsional)
              </label>
              <input
                type="url"
                maxLength={240}
                value={adUrl}
                onChange={(e) => setAdUrl(e.target.value)}
                placeholder="https://shopee.co.id/..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 focus:outline-2 focus:outline-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Judul Iklan Baris (maks. 60 karakter)
              </label>
              <input
                type="text"
                maxLength={60}
                value={adTitle}
                onChange={(e) => setAdTitle(e.target.value)}
                placeholder="Contoh: Promo Gadget & Gaming Murah!"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 focus:outline-2 focus:outline-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Deskripsi Iklan Singkat (maks. 120 karakter)
              </label>
              <input
                type="text"
                maxLength={120}
                value={adDescription}
                onChange={(e) => setAdDescription(e.target.value)}
                placeholder="Contoh: Diskon spesial HP, PC & elektronik rumah tangga."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 focus:outline-2 focus:outline-orange-500"
              />
            </div>
          </div>

          {/* Tiered Custom Affiliate Links + Hot Promo Builder */}
          <div className="pt-4 border-t border-amber-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-orange-600" aria-hidden="true" />
                <span>Daftar Link Produk &amp; Label Promo Panas</span>
              </h3>
              <p className="text-xs text-stone-600">
                Peringkat #{myRank} berhak memasang maksimal {maxAllowedProducts} link langsung.
              </p>
            </div>

            <p className="text-xs text-stone-600">
              Tambahkan label promo seperti <span className="font-semibold">Diskon 50% Hari Ini</span> atau <span className="font-semibold">Harga Spesial 99rb</span> agar pemain makin tertarik membuka produkmu saat kado meledak!
            </p>

            {shopProducts.length > 0 && (
              <div className="grid grid-cols-1 gap-2">
                {shopProducts.map((prod, idx) => {
                  const isActiveInRank = idx < maxAllowedProducts;
                  const isCustomDirect = isDirectAffiliateShortOrTrackedUrl(prod.customUrl);
                  return (
                    <div
                      key={`${prod.title}-${idx}`}
                      className={`bg-white rounded-xl border p-3 flex items-center justify-between gap-2.5 ${
                        isActiveInRank ? 'border-stone-200' : 'border-stone-200 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FruitAvatar tierLevel={prod.tierLevel} size={36} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {idx + 1}. {prod.title}
                          </p>
                          {prod.promoLabel && (
                            <p className="text-[11px] font-bold text-orange-600 flex items-center gap-1 truncate">
                              <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{prod.promoLabel}</span>
                            </p>
                          )}
                          <p className="text-[11px] text-stone-500 truncate">
                            {isCustomDirect ? 'Link custom affiliate aktif' : 'Link produk langsung'} · {prod.customUrl}
                            {!isActiveInRank ? ' · Melebihi kuota peringkat' : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(idx)}
                        aria-label={`Hapus produk ${prod.title}`}
                        className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {shopProducts.length < maxAllowedProducts && (
              <div className="bg-white rounded-xl border border-stone-200 p-3 grid grid-cols-1 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Nama Produk (maks. 60)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={newProdTitle}
                    onChange={(e) => setNewProdTitle(e.target.value)}
                    placeholder="Contoh: Xiaomi Smart TV 43 4K"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Link Custom Affiliate / Produk
                  </label>
                  <input
                    type="url"
                    maxLength={300}
                    value={newProdUrl}
                    onChange={(e) => setNewProdUrl(e.target.value)}
                    placeholder="https://s.shopee.co.id/..."
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Label Promo Panas (opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={36}
                    value={newProdPromo}
                    onChange={(e) => setNewProdPromo(e.target.value)}
                    placeholder="Contoh: Diskon 50% Hari Ini"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Ikon Karakter
                  </label>
                  <select
                    value={newProdTier}
                    onChange={(e) => setNewProdTier(Number(e.target.value))}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-900"
                  >
                    {FRUIT_TIERS.map((t) => (
                      <option key={t.level} value={t.level}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleAddProduct}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Link</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={adBusy}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              {adBusy ? 'Menyimpan...' : 'Simpan Iklan & Promo Top 10'}
            </button>
          </div>
        </form>
      )}

      {/* Monthly Top 10 Leaderboard + Past Month Archive */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-stone-200 flex flex-col gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-orange-500 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-stone-900">
                {boardView === 'current'
                  ? `Top 10 Bulan Ini (${formatMonthLabel(currentMonthKey)})`
                  : boardView === 'rookie'
                    ? `Liga Pemula Top 5 (${currentWeekKey})`
                    : `Arsip Juara Bulan Lalu (${formatMonthLabel(previousMonthKey)})`}
              </h2>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5">
              {boardView === 'current'
                ? 'Reset tgl 1 pukul 00:00 WIB · Kuota produk tampil 10 → 1'
                : boardView === 'rookie'
                  ? 'Reset tiap Senin · Peluang cepat pemain baru tampil di Top 5!'
                  : 'Daftar resmi 10 juara terbaik bulan sebelumnya'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setBoardView('current');
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                boardView === 'current'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bulan Ini</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setBoardView('rookie');
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                boardView === 'rookie'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pemula ({weeklyRookieEntries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setBoardView('archive');
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                boardView === 'archive'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Arsip ({lastMonthEntries.length})</span>
            </button>
          </div>
        </div>

        {(boardLoading && boardView === 'current') || (rookieLoading && boardView === 'rookie') ? (
          <div className="p-8 text-center text-xs text-stone-500">
            Memuat papan skor...
          </div>
        ) : (boardError && boardView === 'current') || (rookieError && boardView === 'rookie') ? (
          <div className="p-6 text-center text-xs text-red-600">
            {boardView === 'rookie' ? rookieError : boardError}
          </div>
        ) : displayedEntries.length === 0 ? (
          <div className="p-6 text-center">
            <p className="font-display text-base font-bold text-stone-800">
              {boardView === 'current'
                ? 'Jadilah Juara #1 Bulan Ini!'
                : boardView === 'rookie'
                  ? 'Jadilah Juara #1 Liga Pemula Minggu Ini!'
                  : 'Belum Ada Arsip Juara Bulan Lalu'}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {boardView === 'current'
                ? 'Setiap tanggal 1 skor direset agar semua pemain berpeluang masuk Top 10 dan menampilkan hingga 10 link produk promo Shopee.'
                : boardView === 'rookie'
                  ? 'Liga Pemula direset tiap minggu sehingga pemain baru lebih cepat meraih Top 5 & memajang toko Shopee!'
                  : 'Pemenang bulan ini akan otomatis tercatat sebagai arsip kehormatan saat berganti ke bulan berikutnya.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {displayedEntries.map((entry, idx) => {
              const rank = idx + 1;
              const quota = getMaxShopProductsForRank(rank);
              const activeItemsCount = Math.min(entry.shopProducts?.length || 0, quota);
              const tier = getFruitTier(entry.maxTier);
              const isMe = currentUser?.uid === entry.userId;
              const hasAd = entry.adTitle.trim().length > 0;
              const hasSpot = Boolean(entry.spotlightActive);

              return (
                <div
                  key={entry.userId}
                  className={`p-3.5 flex flex-col gap-2.5 ${
                    hasSpot
                      ? 'bg-gradient-to-r from-amber-100/80 via-yellow-50 to-orange-50 border-l-4 border-amber-500'
                      : isMe
                        ? 'bg-amber-50/40'
                        : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 font-display text-base font-extrabold text-stone-900 tabular-nums shrink-0">
                        #{rank}
                      </span>
                      <FruitAvatar tierLevel={tier.level} size={40} happy={idx < 3} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1">
                          <p className="font-display text-sm font-bold text-stone-900 truncate">
                            {entry.playerName} {isMe ? '(Kamu)' : ''}
                          </p>
                          {hasSpot && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-black bg-amber-400 text-amber-950">
                              <Crown className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              <span>SPOTLIGHT</span>
                            </span>
                          )}
                          {entry.badgeLabel && (
                            <span
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold ${
                                entry.badgeLabel.includes('VIP')
                                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-xs'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              <Award className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                              <span>{entry.badgeLabel}</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 truncate tabular-nums">
                          {tier.name} · Kuota {quota} ({activeItemsCount} aktif)
                          {entry.shopName ? ` · ${entry.shopName}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-display text-lg font-extrabold text-orange-600 tabular-nums leading-none">
                        {entry.bestScore.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[10px] font-semibold text-stone-400 mt-0.5">Poin</p>
                    </div>
                  </div>

                  {/* Top 10 Player Ad Card */}
                  {hasAd && (
                    <div className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-orange-600 truncate">
                          {entry.adTitle}
                        </p>
                        {entry.adDescription && (
                          <p className="text-[11px] text-stone-600 truncate mt-0.5">
                            {entry.adDescription}
                          </p>
                        )}
                      </div>
                      {entry.adUrl && (
                        <a
                          href={entry.adUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-orange-400 text-[11px] font-bold text-stone-800 inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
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

      {/* Personal Local Stats & Top 5 */}
      <div className="space-y-4 pt-3 border-t border-stone-200">
        <h2 className="font-display text-lg font-extrabold text-stone-900">
          Catatan Pribadi di Perangkat Ini
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5">
            <p className="text-[11px] font-semibold text-stone-500">Rekor Tertinggi</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-orange-600 tabular-nums truncate">
              {saveData.bestScore.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5">
            <p className="text-[11px] font-semibold text-stone-500">Total Gabungan</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-stone-900 tabular-nums truncate">
              {saveData.totalMerges.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5">
            <p className="text-[11px] font-semibold text-stone-500">Permainan Selesai</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-stone-900 tabular-nums truncate">
              {saveData.totalGames.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5">
            <p className="text-[11px] font-semibold text-stone-500">Total Kado Diambil</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber-600 tabular-nums truncate">
              {saveData.totalGiftsOpened.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5">
            <p className="text-[11px] font-semibold text-stone-500">Total Kado Diklik</p>
            <p className="mt-1 font-display text-xl font-extrabold text-emerald-600 tabular-nums truncate">
              {saveData.totalGiftsClicked.toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] font-semibold text-stone-500 tabular-nums">
              +{(saveData.totalGiftsClicked * 150).toLocaleString('id-ID')} poin
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-3.5 flex items-center gap-2.5 min-w-0">
            <FruitAvatar tierLevel={highestEverTier} size={38} happy />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-stone-500">Terbesar</p>
              <p className="mt-0.5 font-display text-sm font-bold text-stone-900 truncate">
                {getFruitTier(highestEverTier).name}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-stone-900">
              5 Skor Pribadi Terbaik
            </h3>
          </div>

          {saveData.recentRecords.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500">
              Mainkan satu ronde sampai selesai untuk melihat catatan pribadimu di sini.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {saveData.recentRecords.map((rec, index) => {
                const tier = getFruitTier(rec.maxTier);
                return (
                  <div
                    key={rec.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 font-display text-sm font-bold text-stone-500 tabular-nums shrink-0">
                        #{index + 1}
                      </span>
                      <FruitAvatar tierLevel={tier.level} size={32} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-stone-900 truncate">
                          {tier.name}
                        </p>
                        <p className="text-[11px] text-stone-500 tabular-nums">
                          {rec.merges}x gabung · {formatIndonesianDate(rec.dateIso)}
                        </p>
                      </div>
                    </div>
                    <p className="font-display text-base font-extrabold text-orange-600 tabular-nums shrink-0">
                      {rec.score.toLocaleString('id-ID')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bulk Importer for Real Direct Shopee Product Links */}
        <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-stone-900">
                Katalog Kado Campuran: {getTotalMixedGiftCatalogSize()} Produk Aktif
              </p>
              <p className="text-[11px] text-stone-600">
                300 Produk Katalog + 300 Kado Kategori/Roda + {customDirectCount} Link Produk Langsung (Terbuka unik: {getUniqueGiftsSeenCount()})
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setBulkOpen((o) => !o);
              }}
              className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {bulkOpen ? 'Tutup Impor' : 'Impor Link Langsung'}
            </button>
          </div>

          {bulkOpen && (
            <div className="space-y-2.5 pt-2 border-t border-amber-200">
              <p className="text-[11px] text-stone-700 leading-relaxed">
                Tempel daftar link langsung dari Shopee Affiliate Portal Anda (maks. 600 baris). Format per baris:
                <br />
                <span className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  Huawei Pura 70 16GB | https://s.shopee.co.id/xxxx | HP &amp; Gadget
                </span>
                {' '}atau langsung tempel URL{' '}
                <span className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-amber-200">
                  https://shopee.co.id/...-i.12345.67890
                </span>
                .
              </p>
              <textarea
                rows={5}
                value={bulkRawText}
                onChange={(e) => setBulkRawText(e.target.value)}
                placeholder={'Huawei MatePad 16GB | https://s.shopee.co.id/contoh1 | HP & Gadget\nhttps://shopee.co.id/Mouse-Gaming-RGB-i.123456.789012'}
                className="w-full p-3 rounded-xl bg-white border border-stone-200 text-xs text-stone-900 font-mono focus:outline-2 focus:outline-orange-500"
              />
              {bulkFeedback && (
                <p className="text-[11px] font-bold text-emerald-700">{bulkFeedback}</p>
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButton();
                    clearCustomDirectGiftItems();
                    setBulkRawText('');
                    setCustomDirectCount(0);
                    setBulkFeedback('Daftar link langsung dikosongkan. Kembali memakai 600 katalog bawaan.');
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
                >
                  Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButton();
                    const saved = saveCustomDirectGiftLines(bulkRawText);
                    setCustomDirectCount(saved.length);
                    setBulkFeedback(
                      saved.length > 0
                        ? `Berhasil memuat ${saved.length} link produk langsung & mencampurnya ke kado!`
                        : 'Tidak ada URL shopee.co.id / s.shopee.co.id yang valid ditemukan.'
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Simpan &amp; Campur ke Kado
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onOpenPlayStoreInfo();
          }}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          <span>Kebijakan Privasi &amp; Panduan Rilis Play Store</span>
        </button>
      </div>
    </section>
  );
}
