import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Coins,
  Crown,
  ExternalLink,
  Flame,
  Gift,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { recordChampionSupport } from '../firebase';
import { soundEngine } from '../game/audio';
import { MAX_DAILY_SUPPORT_TICKETS } from '../game/retention';
import {
  SHOPEE_FEATURED_ITEMS,
  ShopeeFeaturedItem,
  buildTop10ShowcasePool,
  isExactDirectShopeeProductPage,
  resolveAffiliateLink,
} from '../game/shopee';
import { OnlineLeaderboardEntry, PreferredCategory } from '../game/types';
import { getWibDateKey } from '../game/week';
import { FruitAvatar } from './FruitAvatar';
import { GameHubModal } from './GameHubModal';

interface ShowcaseModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: User | null;
  top10Entries: OnlineLeaderboardEntry[];
  preferredCategory: PreferredCategory;
  coins: number;
  dailySupportTicketCount: number;
  isVipBuyerActive: boolean;
  vipBuyerClaimCount: number;
  onEarnCoins: (amount: number) => void;
  onAwardSupportTicket: () => boolean;
  onClaimVipBuyer: () => void;
  onOpenRecords: () => void;
}

const DAILY_SHOWCASE_STORAGE_KEY = 'gadgetfliate_daily_showcase_v1';
const DAILY_MAX_SHOWCASE_REWARDS = 5;
const VISIT_MIN_MS = 3500;

interface DailyShowcaseTrack {
  dateKey: string;
  claimedIds: string[];
  vipClaimedToday?: boolean;
}

function loadDailyShowcaseTrack(todayKey: string): DailyShowcaseTrack {
  try {
    const raw = window.localStorage.getItem(DAILY_SHOWCASE_STORAGE_KEY);
    if (!raw) return { dateKey: todayKey, claimedIds: [] };
    const parsed = JSON.parse(raw) as DailyShowcaseTrack;
    if (parsed.dateKey !== todayKey || !Array.isArray(parsed.claimedIds)) {
      return { dateKey: todayKey, claimedIds: [] };
    }
    return parsed;
  } catch {
    return { dateKey: todayKey, claimedIds: [] };
  }
}

function saveDailyShowcaseTrack(track: DailyShowcaseTrack): void {
  try {
    window.localStorage.setItem(DAILY_SHOWCASE_STORAGE_KEY, JSON.stringify(track));
  } catch {
    // ignore storage quota errors
  }
}

export function ShowcaseModal({
  open,
  onClose,
  currentUser,
  top10Entries,
  preferredCategory,
  coins,
  dailySupportTicketCount,
  isVipBuyerActive,
  vipBuyerClaimCount,
  onEarnCoins,
  onAwardSupportTicket,
  onClaimVipBuyer,
  onOpenRecords,
}: ShowcaseModalProps) {
  const todayKey = getWibDateKey();
  const [dailyTrack, setDailyTrack] = useState<DailyShowcaseTrack>(() =>
    loadDailyShowcaseTrack(todayKey)
  );
  const [pendingItem, setPendingItem] = useState<{
    id: string;
    title: string;
    ownerUid?: string;
    isChampion: boolean;
    startedAt: number;
    elapsedMs: number;
  } | null>(null);
  const [lastVerifiedTitle, setLastVerifiedTitle] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const leftTabRef = useRef(false);

  useEffect(() => {
    if (open) {
      setDailyTrack(loadDailyShowcaseTrack(getWibDateKey()));
      setNotice(null);
      setLastVerifiedTitle(null);
    }
  }, [open]);

  const showcaseItems = useMemo(() => {
    const pool = buildTop10ShowcasePool(top10Entries, preferredCategory);
    const seen = new Set(pool.map((p) => p.id));
    const extras: ShopeeFeaturedItem[] = [];
    for (const item of SHOPEE_FEATURED_ITEMS) {
      if (!seen.has(item.id)) {
        extras.push(item);
      }
      if (pool.length + extras.length >= 12) break;
    }
    return [...pool, ...extras];
  }, [top10Entries, preferredCategory]);

  const isTracking = Boolean(pendingItem);
  useEffect(() => {
    if (!isTracking || !pendingItem) return;

    const markLeft = () => {
      leftTabRef.current = true;
    };

    const checkStatus = () => {
      const elapsed = Date.now() - pendingItem.startedAt;
      const visibleNow = document.visibilityState !== 'hidden' && !document.hidden;
      if ((visibleNow && elapsed >= VISIT_MIN_MS) || elapsed >= VISIT_MIN_MS + 800) {
        leftTabRef.current = false;
        const currentToday = getWibDateKey();
        const latest = loadDailyShowcaseTrack(currentToday);
        const alreadyClaimed = latest.claimedIds.includes(pendingItem.id);
        const underDailyCap = latest.claimedIds.length < DAILY_MAX_SHOWCASE_REWARDS;

        if (!alreadyClaimed && underDailyCap) {
          const nextTrack: DailyShowcaseTrack = {
            dateKey: currentToday,
            claimedIds: [...latest.claimedIds, pendingItem.id],
          };
          saveDailyShowcaseTrack(nextTrack);
          setDailyTrack(nextTrack);
          onEarnCoins(20);
          const gotTicket = pendingItem.isChampion ? onAwardSupportTicket() : false;
          if (pendingItem.ownerUid && currentUser && pendingItem.ownerUid !== currentUser.uid) {
            void recordChampionSupport(currentUser, pendingItem.ownerUid, 'product_click');
          }
          soundEngine.playChestSparkle();
          setLastVerifiedTitle(pendingItem.title);
          setNotice(
            gotTicket
              ? `Bonus Saling Dukung! Kamu dapat +20 Koin & +1 Tiket Kota 3D; Juara dapat Apresiasi!`
              : pendingItem.isChampion
                ? `Terverifikasi! +20 Koin masuk & Juara mendapat Poin Apresiasi!`
                : `Terverifikasi! +20 Koin masuk dari kunjungan "${pendingItem.title}".`
          );
        } else {
          if (pendingItem.ownerUid && currentUser && pendingItem.ownerUid !== currentUser.uid) {
            void recordChampionSupport(currentUser, pendingItem.ownerUid, 'product_click');
          }
          soundEngine.playButton();
          setLastVerifiedTitle(pendingItem.title);
          setNotice(`Terima kasih sudah mendukung "${pendingItem.title}"!`);
        }
        setPendingItem(null);
        return;
      }

      setPendingItem((prev) => (prev ? { ...prev, elapsedMs: elapsed } : null));
    };

    const timerId = window.setInterval(checkStatus, 200);
    window.addEventListener('blur', markLeft);
    window.addEventListener('focus', checkStatus);
    document.addEventListener('visibilitychange', checkStatus);
    return () => {
      window.clearInterval(timerId);
      window.removeEventListener('blur', markLeft);
      window.removeEventListener('focus', checkStatus);
      document.removeEventListener('visibilitychange', checkStatus);
    };
  }, [isTracking, pendingItem, onEarnCoins, onAwardSupportTicket, currentUser]);

  const rewardsRemaining = Math.max(
    0,
    DAILY_MAX_SHOWCASE_REWARDS - dailyTrack.claimedIds.length
  );

  return (
    <GameHubModal
      open={open}
      onClose={onClose}
      title="Etalase Juara Top 10"
      subtitle="Cek produk viral pilihan Juara & panen +20 Koin!"
      accent="orange"
      icon={<Crown className="w-5 h-5 text-white" aria-hidden="true" />}
    >
      <div className="space-y-3.5">
        {/* Win-Win Ecosystem Card + VIP Pembeli Status */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 border-b-4 border-orange-700 p-3.5 text-white space-y-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Untung Bareng GadgetAffiliate</span>
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-black/20 text-[10px] font-extrabold tabular-nums">
              {isVipBuyerActive
                ? `VIP Pembeli Aktif (${vipBuyerClaimCount}x)`
                : `Koin Hari Ini: ${rewardsRemaining}/${DAILY_MAX_SHOWCASE_REWARDS}`}
            </span>
          </div>
          <p className="text-[11px] font-bold text-amber-50 leading-relaxed">
            Dukung produk Juara Top 10 (min. 3,5 dtk) untuk panen <strong className="text-white">+20 Koin</strong> &amp; bonus{' '}
            <strong className="text-white">+1 Tiket Kota 3D</strong> ({Math.max(0, MAX_DAILY_SUPPORT_TICKETS - dailySupportTicketCount)}/{MAX_DAILY_SUPPORT_TICKETS} hari ini), sementara Juara mendapat poin apresiasi!
          </p>
        </div>

        {lastVerifiedTitle && !dailyTrack.vipClaimedToday && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-3 space-y-2 animate-pop-bounce">
            <p className="text-xs font-extrabold text-amber-950">
              Sudah checkout / masuk keranjang untuk &ldquo;{lastVerifiedTitle}&rdquo;?
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playVipUnlock();
                const currentToday = getWibDateKey();
                const nextTrack: DailyShowcaseTrack = {
                  ...dailyTrack,
                  dateKey: currentToday,
                  vipClaimedToday: true,
                };
                saveDailyShowcaseTrack(nextTrack);
                setDailyTrack(nextTrack);
                onClaimVipBuyer();
                setNotice(
                  'VIP Pembeli Aktif! +500 Poin Booster, +35 Koin, +1 Bom & Kilat + Bingkai Emas terpasang!'
                );
              }}
              className="arcade-btn arcade-btn-amber w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-black cursor-pointer"
            >
              Klaim VIP Pembeli (+500 Poin &amp; Bingkai Emas)
            </button>
          </div>
        )}

        {pendingItem && (
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-300 p-3 space-y-1.5">
            <p className="text-xs font-extrabold text-sky-900">
              Melacak kunjungan: {pendingItem.title} (
              {Math.min(3.5, pendingItem.elapsedMs / 1000).toFixed(1)} / 3,5 dtk)
            </p>
            <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-150"
                style={{
                  width: `${Math.min(100, (pendingItem.elapsedMs / VISIT_MIN_MS) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-3 py-2 text-xs font-extrabold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {/* Product List */}
        <div className="space-y-2">
          {showcaseItems.map((item) => {
            const isClaimed = dailyTrack.claimedIds.includes(item.id);
            const isChamp = item.rankBadge !== undefined;
            const href = resolveAffiliateLink(item, `etalase_${item.id}`);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-3 flex items-center justify-between gap-2.5 ${
                  item.spotlightActive
                    ? 'bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-50 border-amber-500 shadow-sm'
                    : isChamp
                      ? 'bg-amber-50/80 border-amber-300'
                      : 'bg-white border-stone-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FruitAvatar tierLevel={item.tierLevel} size={42} happy={isChamp} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isChamp && (
                        <span className="px-1.5 py-0.5 rounded-md bg-orange-500 text-white text-[9px] font-black">
                          JUARA #{item.rankBadge}
                        </span>
                      )}
                      {item.spotlightActive && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-amber-950 text-[9px] font-black inline-flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>SPOTLIGHT</span>
                        </span>
                      )}
                      {item.promoLabel && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-rose-600 truncate">
                          <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.promoLabel}</span>
                        </span>
                      )}
                    </div>
                    <p className="font-display text-xs font-extrabold text-stone-900 truncate mt-0.5">
                      {item.title}
                    </p>
                    <p className="text-[10px] font-semibold text-stone-500 truncate">
                      {item.category}
                      {isExactDirectShopeeProductPage(item.customUrl) ? ' · Link Langsung' : ''}
                    </p>
                  </div>
                </div>

                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButton();
                    leftTabRef.current = false;
                    setPendingItem({
                      id: item.id,
                      title: item.title,
                      ownerUid: item.ownerUid,
                      isChampion: isChamp,
                      startedAt: Date.now(),
                      elapsedMs: 0,
                    });
                  }}
                  className={`arcade-btn px-2.5 py-2 rounded-xl text-[10px] font-black inline-flex flex-col items-center justify-center shrink-0 min-w-[82px] ${
                    isClaimed || rewardsRemaining === 0
                      ? 'arcade-btn-sky'
                      : 'arcade-btn-orange'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {isChamp && !isClaimed && dailySupportTicketCount < MAX_DAILY_SUPPORT_TICKETS ? (
                      <Ticket className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>
                      {isClaimed
                        ? 'Dukung'
                        : isChamp && dailySupportTicketCount < MAX_DAILY_SUPPORT_TICKETS
                          ? '+20 & 1T'
                          : '+20 Koin'}
                    </span>
                  </span>
                  <span className="text-[9px] opacity-90 inline-flex items-center gap-0.5">
                    <span>Shopee</span>
                    <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                </a>
              </div>
            );
          })}
        </div>

        {/* CTA to compete for Top 10 Affiliate Seller Slot */}
        <div className="rounded-2xl bg-stone-900 text-white p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-xs font-black text-amber-300 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Mau Produkmu Tampil di Sini?</span>
            </p>
            <p className="text-[11px] text-stone-300 mt-0.5">
              Dompetmu: {coins.toLocaleString('id-ID')} Koin · Kejar Top 10 sekarang!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              onClose();
              onOpenRecords();
            }}
            className="arcade-btn arcade-btn-amber px-3 py-2 rounded-xl text-xs font-black shrink-0 inline-flex items-center gap-1"
          >
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Top 10</span>
          </button>
        </div>

        <p className="text-[10px] text-center text-stone-500">
          <Coins className="w-3 h-3 inline mr-1 -mt-0.5 text-amber-500" aria-hidden="true" />
          Tautan di etalase ini mengarah ke halaman produk/afiliasi Shopee milik pemenang Top 10 dan pengelola.
        </p>
      </div>
    </GameHubModal>
  );
}
