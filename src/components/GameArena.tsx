import { User } from 'firebase/auth';
import {
  Bomb,
  Clock,
  Coins,
  Compass,
  Crown,
  ExternalLink,
  Flame,
  Gift,
  ImageDown,
  Music,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  Ticket,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MUSIC_TRACKS,
  getMusicTrackSpec,
  getTrackForLevel,
  soundEngine,
} from '../game/audio';
import {
  GRAND_BONUS_CONSTANTS,
  calcMergeGrandBonusEnergy,
} from '../game/adventureHeroes';
import { getCityThemeForLevel } from '../game/cityBackdrop';
import { getFruitTier } from '../game/fruits';
import {
  MAX_GAME_LEVEL,
  applyLevelXp,
  getBossChallenge,
  getLevelRankInfo,
  getLevelSpec,
  getPointsNeededForLevel,
  pickDropTierForLevel,
} from '../game/levels';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PhysicsWorld,
} from '../game/physics';
import { renderPhysicsScene } from '../game/renderer';
import { MilestoneProgressSummary } from '../game/milestones';
import {
  CheckInStatus,
  DailyChallengeSpec,
  LuckySpinSlice,
  VIP_BUYER_REWARD,
  getWibMidnightCountdown,
} from '../game/retention';
import { shareOrDownloadScoreCard } from '../game/scoreCard';
import {
  PRODUCT_CATEGORIES,
  SHOPEE_FEATURED_ITEMS,
  ShopeeFeaturedItem,
  buildTop10ShowcasePool,
  getTotalMixedGiftCatalogSize,
  getUniqueGiftsSeenCount,
  isExactDirectShopeeProductPage,
  pickRandomShopeeGift,
  resolveAffiliateLink,
} from '../game/shopee';
import { GiftPoolSourceMode } from '../game/shopeeCatalog600';
import {
  BadgeId,
  GameState,
  JarSkinId,
  MusicTrackId,
  OnlineLeaderboardEntry,
  PreferredCategory,
} from '../game/types';
import { CreatorCredit } from './CreatorCredit';
import { FruitAvatar } from './FruitAvatar';
import { GadgetFliateWordmark } from './GadgetFliateWordmark';
import { LuckySpinModal } from './LuckySpinModal';
import { PWAInstallButton } from './PWAControls';

interface GameArenaProps {
  gameState: GameState;
  bestScore: number;
  dailyGiftClicks: number;
  dailyMissionClaimed: boolean;
  unlockedTiers: number[];
  isVisible: boolean;
  modalPaused: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  preferredStartTrack: MusicTrackId;
  autoLevelMusic: boolean;
  preferredCategory: PreferredCategory;
  savedGameLevel: number;
  savedLevelXp: number;
  highestLevel: number;
  checkInStatus: CheckInStatus;
  pendingBonusBombs: number;
  pendingBonusZaps: number;
  pendingBonusScore: number;
  pendingBonusShakes: number;
  coins: number;
  selectedSkin: JarSkinId;
  isVipBuyerActive: boolean;
  milestoneSummary: MilestoneProgressSummary;
  grandBonusTickets: number;
  grandBonusEnergy: number;
  pendingShopeeCrateTrigger: number;
  onClearShopeeCrateTrigger: () => void;
  onAddGrandBonusEnergy: (amount: number) => boolean;
  onAwardGrandBonusTicket: (count?: number) => void;
  onOpenHangar: () => void;
  goldenHourActive?: boolean;
  goldenHourText?: string;
  dailyChallenge: DailyChallengeSpec;
  dailyChallengeDone: boolean;
  referralCode: string;
  currentUser: User | null;
  top10Entries: OnlineLeaderboardEntry[];
  onToggleSound: () => void;
  onSelectStartTrack: (trackId: MusicTrackId) => void;
  onSelectCategory: (category: PreferredCategory) => void;
  onOpenMissions: () => void;
  onOpenCoinShop: () => void;
  onOpenPlayStoreInfo: () => void;
  onEarnCoins: (amount: number) => void;
  onSpendCoins: (amount: number) => boolean;
  onClaimVipBuyerReward: (options?: { inActiveRun?: boolean }) => void;
  onCompleteDailyChallenge: (rewardCoins: number, rewardShakes: number) => void;
  onConsumeStarterBonuses: () => void;
  onSpinPrize: (prize: LuckySpinSlice, updatedRunScore: number) => void;
  onRunMetricsChange: (metrics: {
    merges: number;
    combo: number;
    score: number;
    trackId: MusicTrackId;
  }) => void;
  onStartGame: () => void;
  onPauseToggle: () => void;
  onRestartGame: () => void;
  onFinishRun: (finalScore: number, maxTier: number, merges: number) => void;
  onShareBonus: (updatedScore: number) => void;
  onProgressUpdate: (payload: {
    newTierDiscovered?: number;
    mergesIncrement?: number;
    giftsOpenedIncrement?: number;
    giftsClickedIncrement?: number;
    markDailyMissionClaimed?: boolean;
    unlockedBadges?: BadgeId[];
    nextGameLevel?: number;
    nextLevelXp?: number;
  }) => void;
  onOpenAlbum: () => void;
  onOpenShowcase: () => void;
  onOpenRecords: () => void;
  onOpenMilestones: () => void;
  onSubmitRunOnline: (score: number, maxTier: number, merges: number) => Promise<void>;
}

const PRODUCT_OPEN_MIN_MS = 3500;

export function GameArena({
  gameState,
  bestScore,
  dailyGiftClicks,
  dailyMissionClaimed,
  unlockedTiers,
  isVisible,
  modalPaused,
  soundEnabled,
  preferredStartTrack,
  autoLevelMusic,
  preferredCategory,
  savedGameLevel,
  savedLevelXp,
  highestLevel,
  checkInStatus,
  pendingBonusBombs,
  pendingBonusZaps,
  pendingBonusScore,
  pendingBonusShakes,
  coins,
  selectedSkin,
  isVipBuyerActive,
  milestoneSummary,
  grandBonusTickets,
  grandBonusEnergy,
  pendingShopeeCrateTrigger,
  onClearShopeeCrateTrigger,
  onAddGrandBonusEnergy,
  onAwardGrandBonusTicket,
  onOpenHangar,
  goldenHourActive = false,
  goldenHourText = '',
  dailyChallenge,
  dailyChallengeDone,
  referralCode,
  currentUser,
  top10Entries,
  onToggleSound,
  onSelectStartTrack,
  onSelectCategory,
  onOpenMissions,
  onOpenCoinShop,
  onOpenPlayStoreInfo,
  onEarnCoins,
  onSpendCoins,
  onClaimVipBuyerReward,
  onCompleteDailyChallenge,
  onConsumeStarterBonuses,
  onSpinPrize,
  onRunMetricsChange,
  onStartGame,
  onPauseToggle,
  onRestartGame,
  onFinishRun,
  onShareBonus,
  onProgressUpdate,
  onOpenAlbum,
  onOpenShowcase,
  onOpenRecords,
  onOpenMilestones,
  onSubmitRunOnline,
}: GameArenaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<PhysicsWorld>(new PhysicsWorld());
  const aimXRef = useRef<number>(CANVAS_WIDTH * 0.5);
  const bombPosRef = useRef<{ x: number; y: number }>({
    x: CANVAS_WIDTH * 0.5,
    y: CANVAS_HEIGHT * 0.55,
  });
  const canDropRef = useRef<boolean>(true);
  const dropCooldownRef = useRef<number | null>(null);

  const [startFromLevelOne, setStartFromLevelOne] = useState(false);
  const [activeLevel, setActiveLevel] = useState<number>(savedGameLevel);
  const [activeLevelXp, setActiveLevelXp] = useState<number>(savedLevelXp);

  const [score, setScore] = useState(0);
  const [mergesCount, setMergesCount] = useState(0);
  const [maxTierReached, setMaxTierReached] = useState(1);
  const [comboDisplay, setComboDisplay] = useState(0);
  const [currentTier, setCurrentTier] = useState<number>(() =>
    pickDropTierForLevel(savedGameLevel)
  );
  const [nextTier, setNextTier] = useState<number>(() =>
    pickDropTierForLevel(savedGameLevel)
  );
  const [discoveryBanner, setDiscoveryBanner] = useState<number | null>(null);
  const [sessionNewTiers, setSessionNewTiers] = useState<number[]>([]);

  const [bombsLeft, setBombsLeft] = useState(3);
  const [zapsLeft, setZapsLeft] = useState(2);
  const [shakesLeft, setShakesLeft] = useState(2);
  const [bombMode, setBombMode] = useState(false);
  const [comboRatio, setComboRatio] = useState(0);
  const [feverPct, setFeverPct] = useState(0);
  const [nearMissPct, setNearMissPct] = useState(0);
  const [feverRemainingSec, setFeverRemainingSec] = useState(0);
  const [coinBounce, setCoinBounce] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardStatusText, setCardStatusText] = useState<string | null>(null);
  const [helperNotice, setHelperNotice] = useState<string | null>(null);
  const [availableGiftsCount, setAvailableGiftsCount] = useState(0);
  const [activeGift, setActiveGift] = useState<{
    product: ShopeeFeaturedItem;
    rewardLabel: string;
    linkClicked: boolean;
    visitVerified: boolean;
    checkoutBonusClaimed: boolean;
    tooFastHint: boolean;
    trackingElapsedMs: number;
  } | null>(null);
  const [reviveOffer, setReviveOffer] = useState<{
    product: ShopeeFeaturedItem;
    linkClicked: boolean;
    trackingElapsedMs: number;
  } | null>(null);
  const [activeTrackId, setActiveTrackId] = useState<MusicTrackId>(preferredStartTrack);
  const [shareCount, setShareCount] = useState(0);
  const [onlineSyncState, setOnlineSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showSpinModal, setShowSpinModal] = useState(false);
  const [spinUsedThisRun, setSpinUsedThisRun] = useState(false);
  const [flashCountdown, setFlashCountdown] = useState(() => getWibMidnightCountdown());
  const [bossMergesDone, setBossMergesDone] = useState(0);
  const [bossCompletedLevel, setBossCompletedLevel] = useState<number | null>(null);

  const nextBombBonusAtRef = useRef(350);
  const nextZapBonusAtRef = useRef(600);
  const lastShareAtRef = useRef(0);
  const visitStartedAtRef = useRef<number | null>(null);
  const reviveStartedAtRef = useRef<number | null>(null);
  const leftTabRef = useRef(false);
  const reviveUsedRef = useRef(false);
  const bossMergesRef = useRef(0);
  const bossCompletedLevelRef = useRef<number | null>(null);
  const bossTrackedLevelRef = useRef<number>(savedGameLevel);
  const cityTimeRef = useRef<number>(0);
  const cityScrollXRef = useRef<number>(0);
  const citySpeedMultRef = useRef<number>(1);
  const feverSecRef = useRef<number>(0);
  const feverPctRef = useRef<number>(0);
  const nearMissPctRef = useRef<number>(0);
  const prevFeverActiveRef = useRef<boolean>(false);
  const comboPctRef = useRef<number>(0);
  const prevCoinsRef = useRef<number>(coins);

  const activeLevelRef = useRef(activeLevel);
  const activeLevelXpRef = useRef(activeLevelXp);
  const scoreRef = useRef(score);
  const mergesRef = useRef(mergesCount);
  const maxTierRef = useRef(maxTierReached);
  const currentTierRef = useRef(currentTier);
  const nextTierRef = useRef(nextTier);
  const bombModeRef = useRef(bombMode);
  const unlockedRef = useRef(new Set(unlockedTiers));
  const dailyGiftClicksRef = useRef(dailyGiftClicks);
  const dailyMissionClaimedRef = useRef(dailyMissionClaimed);
  const selectedSkinRef = useRef<JarSkinId>(selectedSkin);
  const dailyChallengeRef = useRef<DailyChallengeSpec>(dailyChallenge);
  const dailyChallengeDoneRef = useRef<boolean>(dailyChallengeDone);
  const onEarnCoinsRef = useRef(onEarnCoins);
  const onCompleteDailyChallengeRef = useRef(onCompleteDailyChallenge);
  const grandBonusEnergyRef = useRef(grandBonusEnergy);
  const onAddGrandBonusEnergyRef = useRef(onAddGrandBonusEnergy);
  const onAwardGrandBonusTicketRef = useRef(onAwardGrandBonusTicket);

  activeLevelRef.current = activeLevel;
  activeLevelXpRef.current = activeLevelXp;
  scoreRef.current = score;
  mergesRef.current = mergesCount;
  maxTierRef.current = maxTierReached;
  currentTierRef.current = currentTier;
  nextTierRef.current = nextTier;
  bombModeRef.current = bombMode;
  unlockedRef.current = new Set(unlockedTiers);
  dailyGiftClicksRef.current = dailyGiftClicks;
  dailyMissionClaimedRef.current = dailyMissionClaimed;
  selectedSkinRef.current = selectedSkin;
  dailyChallengeRef.current = dailyChallenge;
  dailyChallengeDoneRef.current = dailyChallengeDone;
  onEarnCoinsRef.current = onEarnCoins;
  onCompleteDailyChallengeRef.current = onCompleteDailyChallenge;
  grandBonusEnergyRef.current = grandBonusEnergy;
  onAddGrandBonusEnergyRef.current = onAddGrandBonusEnergy;
  onAwardGrandBonusTicketRef.current = onAwardGrandBonusTicket;

  useEffect(() => {
    const id = window.setInterval(() => {
      setFlashCountdown(getWibMidnightCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (coins > prevCoinsRef.current) {
      setCoinBounce(true);
      const t = window.setTimeout(() => setCoinBounce(false), 320);
      prevCoinsRef.current = coins;
      return () => window.clearTimeout(t);
    }
    prevCoinsRef.current = coins;
  }, [coins]);

  useEffect(() => {
    onRunMetricsChange({
      merges: mergesCount,
      combo: comboDisplay,
      score,
      trackId: activeTrackId,
    });
  }, [mergesCount, comboDisplay, score, activeTrackId, onRunMetricsChange]);

  const resetArenaState = useCallback(() => {
    const startLv = startFromLevelOne ? 1 : savedGameLevel;
    const startXp = startFromLevelOne ? 0 : savedLevelXp;
    const levelSpec = getLevelSpec(startLv);

    worldRef.current.reset();
    worldRef.current.setDifficulty({
      gravityScale: levelSpec.gravityScale,
      restitution: levelSpec.restitution,
      overflowLimitSec: levelSpec.overflowLimitSec,
    });

    if (dropCooldownRef.current !== null) {
      window.clearTimeout(dropCooldownRef.current);
      dropCooldownRef.current = null;
    }
    canDropRef.current = true;
    aimXRef.current = CANVAS_WIDTH * 0.5;
    bombPosRef.current = { x: CANVAS_WIDTH * 0.5, y: CANVAS_HEIGHT * 0.55 };

    activeLevelRef.current = startLv;
    activeLevelXpRef.current = startXp;
    setActiveLevel(startLv);
    setActiveLevelXp(startXp);

    bossTrackedLevelRef.current = startLv;
    bossMergesRef.current = 0;
    bossCompletedLevelRef.current = null;
    setBossMergesDone(0);
    setBossCompletedLevel(null);

    const hasStarterBonuses =
      pendingBonusBombs > 0 ||
      pendingBonusZaps > 0 ||
      pendingBonusScore > 0 ||
      pendingBonusShakes > 0;
    const starterScore = pendingBonusScore + milestoneSummary.starterScoreBonus;
    const first = pickDropTierForLevel(startLv);
    const second = pickDropTierForLevel(startLv);

    scoreRef.current = starterScore;
    setScore(starterScore);
    setMergesCount(0);
    setMaxTierReached(1);
    setComboDisplay(0);
    setCurrentTier(first);
    setNextTier(second);
    setDiscoveryBanner(null);
    setSessionNewTiers([]);
    setBombsLeft(Math.min(9, 3 + pendingBonusBombs));
    setZapsLeft(Math.min(9, 2 + pendingBonusZaps));
    setShakesLeft(Math.min(9, 2 + pendingBonusShakes));
    setBombMode(false);
    feverSecRef.current = 0;
    feverPctRef.current = 0;
    nearMissPctRef.current = 0;
    prevFeverActiveRef.current = false;
    comboPctRef.current = 0;
    setFeverRemainingSec(0);
    setFeverPct(0);
    setNearMissPct(0);
    setComboRatio(0);
    setCardStatusText(null);
    setHelperNotice(
      hasStarterBonuses
        ? 'Bonus Check-in / Toko / Undangan aktif!'
        : milestoneSummary.starterScoreBonus > 0
          ? `Bonus Tangga Hadiah +${milestoneSummary.starterScoreBonus} Poin Awal aktif!`
          : null
    );
    setAvailableGiftsCount(0);
    setActiveGift(null);
    reviveUsedRef.current = false;
    setReviveOffer(null);
    reviveStartedAtRef.current = null;
    setShowSpinModal(false);
    setSpinUsedThisRun(false);
    setActiveTrackId(preferredStartTrack);
    soundEngine.setTrack(preferredStartTrack, true);
    soundEngine.setFlowState({ isFever: false, combo: 0, danger: 0 });
    setShareCount(0);
    setOnlineSyncState('idle');
    citySpeedMultRef.current = 1;
    nextBombBonusAtRef.current = 350 + starterScore;
    nextZapBonusAtRef.current = 600 + starterScore;

    if (hasStarterBonuses) {
      onConsumeStarterBonuses();
    }
  }, [
    preferredStartTrack,
    savedGameLevel,
    savedLevelXp,
    startFromLevelOne,
    pendingBonusBombs,
    pendingBonusZaps,
    pendingBonusScore,
    pendingBonusShakes,
    milestoneSummary.starterScoreBonus,
    onConsumeStarterBonuses,
  ]);

  const prevGameStateRef = useRef<GameState>(gameState);
  useEffect(() => {
    const prev = prevGameStateRef.current;
    prevGameStateRef.current = gameState;
    if (gameState === 'PLAYING' && (prev === 'TITLE_MENU' || prev === 'GAME_OVER')) {
      resetArenaState();
    }
  }, [gameState, resetArenaState]);

  // Absorb power-ups bought from Coin Shop or won mid-run immediately
  useEffect(() => {
    if (gameState !== 'PLAYING' && gameState !== 'PAUSED') return;
    if (pendingBonusBombs <= 0 && pendingBonusZaps <= 0 && pendingBonusShakes <= 0) {
      return;
    }
    if (pendingBonusBombs > 0) {
      setBombsLeft((b) => Math.min(9, b + pendingBonusBombs));
    }
    if (pendingBonusZaps > 0) {
      setZapsLeft((z) => Math.min(9, z + pendingBonusZaps));
    }
    if (pendingBonusShakes > 0) {
      setShakesLeft((s) => Math.min(9, s + pendingBonusShakes));
    }
    onConsumeStarterBonuses();
  }, [
    gameState,
    pendingBonusBombs,
    pendingBonusZaps,
    pendingBonusShakes,
    onConsumeStarterBonuses,
  ]);

  const awardScoreAndBonuses = useCallback(
    (addedPoints: number) => {
      const lvResult = applyLevelXp(
        activeLevelRef.current,
        activeLevelXpRef.current,
        addedPoints
      );
      activeLevelRef.current = lvResult.nextLevel;
      activeLevelXpRef.current = lvResult.nextXp;
      setActiveLevel(lvResult.nextLevel);
      setActiveLevelXp(lvResult.nextXp);

      if (lvResult.levelsGained > 0) {
        const nextSpec = getLevelSpec(lvResult.nextLevel);
        worldRef.current.setDifficulty({
          gravityScale: nextSpec.gravityScale,
          restitution: nextSpec.restitution,
          overflowLimitSec: nextSpec.overflowLimitSec,
        });
        soundEngine.playNewDiscovery();
        if (lvResult.bonusBombs > 0) {
          setBombsLeft((b) => Math.min(9, b + lvResult.bonusBombs));
        }
        if (lvResult.bonusZaps > 0) {
          setZapsLeft((z) => Math.min(9, z + lvResult.bonusZaps));
        }
        setHelperNotice(
          `Naik ke Level ${lvResult.nextLevel} (${nextSpec.rankTitle})! +${lvResult.bonusScore} Poin`
        );
      }

      onProgressUpdate({
        nextGameLevel: lvResult.nextLevel,
        nextLevelXp: lvResult.nextXp,
      });

      const nextScore = scoreRef.current + addedPoints + lvResult.bonusScore;
      scoreRef.current = nextScore;
      setScore(nextScore);

      if (nextScore >= nextBombBonusAtRef.current) {
        nextBombBonusAtRef.current += 350;
        setBombsLeft((b) => Math.min(9, b + 1));
        setHelperNotice('+1 Bom Ledak Dekat gratis!');
      }
      if (nextScore >= nextZapBonusAtRef.current) {
        nextZapBonusAtRef.current += 600;
        setZapsLeft((z) => Math.min(9, z + 1));
      }
    },
    [onProgressUpdate]
  );

  const showcaseItems = buildTop10ShowcasePool(top10Entries, preferredCategory);
  const showcaseItemsRef = useRef(showcaseItems);
  showcaseItemsRef.current = showcaseItems;
  const preferredCategoryRef = useRef(preferredCategory);
  preferredCategoryRef.current = preferredCategory;

  const isTrackingGift = Boolean(
    activeGift && activeGift.linkClicked && !activeGift.visitVerified
  );
  useEffect(() => {
    if (!isTrackingGift) return;

    const markLeftTab = () => {
      leftTabRef.current = true;
    };

    const completeVerification = () => {
      visitStartedAtRef.current = null;
      leftTabRef.current = false;
      soundEngine.unlock();
      soundEngine.playChestSparkle();

      onEarnCoinsRef.current(20);
      onAwardGrandBonusTicketRef.current(1);
      const completedDailyNow =
        !dailyMissionClaimedRef.current && dailyGiftClicksRef.current + 1 >= 3;
      if (completedDailyNow) {
        awardScoreAndBonuses(250);
        setBombsLeft((b) => Math.min(9, b + 1));
        onProgressUpdate({
          giftsClickedIncrement: 1,
          markDailyMissionClaimed: true,
        });
        setHelperNotice('Peti Tuntas + Misi! +1 Tiket Kota 3D, +1 Bom & +250 Poin!');
      } else {
        awardScoreAndBonuses(150);
        onProgressUpdate({ giftsClickedIncrement: 1 });
        setHelperNotice('Produk Terverifikasi! +1 Tiket Kota 3D, +150 Poin & +20 Koin!');
      }

      setActiveGift((prev) =>
        prev
          ? {
              ...prev,
              visitVerified: true,
              tooFastHint: false,
              trackingElapsedMs: PRODUCT_OPEN_MIN_MS,
            }
          : null
      );
    };

    const checkProductOpenStatus = () => {
      const startedAt = visitStartedAtRef.current;
      if (!startedAt) return;

      if (document.hidden || !document.hasFocus()) {
        leftTabRef.current = true;
      }

      const elapsed = Date.now() - startedAt;
      const isVisibleNow = document.visibilityState !== 'hidden' && !document.hidden;

      if (
        (isVisibleNow && elapsed >= PRODUCT_OPEN_MIN_MS) ||
        elapsed >= PRODUCT_OPEN_MIN_MS + 700
      ) {
        completeVerification();
        return;
      }

      setActiveGift((prev) =>
        prev
          ? {
              ...prev,
              tooFastHint: false,
              trackingElapsedMs: elapsed,
            }
          : null
      );
    };

    const intervalId = window.setInterval(checkProductOpenStatus, 180);
    window.addEventListener('blur', markLeftTab);
    window.addEventListener('focus', checkProductOpenStatus);
    window.addEventListener('pageshow', checkProductOpenStatus);
    document.addEventListener('visibilitychange', checkProductOpenStatus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('blur', markLeftTab);
      window.removeEventListener('focus', checkProductOpenStatus);
      window.removeEventListener('pageshow', checkProductOpenStatus);
      document.removeEventListener('visibilitychange', checkProductOpenStatus);
    };
  }, [isTrackingGift, awardScoreAndBonuses, onProgressUpdate]);

  const executeReviveSave = useCallback(
    (sourceLabel: string) => {
      const { points } = worldRef.current.reviveTopClear();
      soundEngine.unlock();
      soundEngine.playReviveFanfare();
      reviveUsedRef.current = true;
      setReviveOffer(null);
      reviveStartedAtRef.current = null;
      awardScoreAndBonuses(points);
      onProgressUpdate({ giftsClickedIncrement: sourceLabel === 'shop' ? 1 : 0 });
      setHelperNotice(
        sourceLabel === 'shop'
          ? 'Toples Diselamatkan + Overclock Aktif! (+150 Poin!)'
          : 'Penyelamatan 30 Koin Berhasil! Lanjut kejar Top 10!'
      );
    },
    [awardScoreAndBonuses, onProgressUpdate]
  );

  const isTrackingRevive = Boolean(reviveOffer && reviveOffer.linkClicked);
  useEffect(() => {
    if (!isTrackingRevive) return;

    const checkReviveVisit = () => {
      const startedAt = reviveStartedAtRef.current;
      if (!startedAt) return;
      const elapsed = Date.now() - startedAt;
      const isVisibleNow = document.visibilityState !== 'hidden' && !document.hidden;
      if (
        (isVisibleNow && elapsed >= PRODUCT_OPEN_MIN_MS) ||
        elapsed >= PRODUCT_OPEN_MIN_MS + 700
      ) {
        awardScoreAndBonuses(150);
        executeReviveSave('shop');
        return;
      }
      setReviveOffer((prev) =>
        prev ? { ...prev, trackingElapsedMs: elapsed } : null
      );
    };

    const id = window.setInterval(checkReviveVisit, 180);
    window.addEventListener('focus', checkReviveVisit);
    document.addEventListener('visibilitychange', checkReviveVisit);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', checkReviveVisit);
      document.removeEventListener('visibilitychange', checkReviveVisit);
    };
  }, [isTrackingRevive, awardScoreAndBonuses, executeReviveSave]);

  useEffect(() => {
    if (gameState !== 'PLAYING' || !autoLevelMusic) return;
    const expectedTrack = getTrackForLevel(
      maxTierReached,
      preferredStartTrack,
      autoLevelMusic,
      activeLevel
    );
    if (expectedTrack !== activeTrackId) {
      setActiveTrackId(expectedTrack);
      soundEngine.setTrack(expectedTrack, true);
      if (maxTierReached >= 4 || activeLevel >= 4) {
        setHelperNotice(`Musik naik level: ${getMusicTrackSpec(expectedTrack).title}!`);
      }
    }
  }, [gameState, maxTierReached, activeLevel, preferredStartTrack, autoLevelMusic, activeTrackId]);

  useEffect(() => {
    if (!discoveryBanner) return;
    const timer = window.setTimeout(() => setDiscoveryBanner(null), 2600);
    return () => window.clearTimeout(timer);
  }, [discoveryBanner]);

  useEffect(() => {
    if (!helperNotice) return;
    const timer = window.setTimeout(() => setHelperNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [helperNotice]);

  // Main 60FPS Physics & Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const world = worldRef.current;
      const shouldSimulate =
        gameState === 'PLAYING' &&
        isVisible &&
        !modalPaused &&
        !activeGift &&
        !reviveOffer;

      if (shouldSimulate) {
        if (canDropRef.current && !bombModeRef.current) {
          world.emitAimSparkle(dt, aimXRef.current, currentTierRef.current);
        }
        world.step(dt, {
          onBounce: (impact) => {
            soundEngine.playBounce(impact);
          },
          onMerge: (newTier, combo, points, _x, _y, isDoubleSmartHome) => {
            awardScoreAndBonuses(points);
            const nextMerges = mergesRef.current + 1;
            const nextMaxTier = Math.max(maxTierRef.current, newTier);

            mergesRef.current = nextMerges;
            maxTierRef.current = nextMaxTier;

            setMergesCount(nextMerges);
            setMaxTierReached(nextMaxTier);
            setComboDisplay(combo);
            citySpeedMultRef.current = Math.min(
              3.5,
              Math.max(citySpeedMultRef.current, 1.5 + combo * 0.35)
            );

            soundEngine.playMerge(newTier, combo);

            const coinGain =
              Math.max(1, Math.floor(newTier / 2)) + (world.isFeverActive ? 2 : 0);
            onEarnCoinsRef.current(coinGain);

            const energyGain = calcMergeGrandBonusEnergy(newTier, combo);
            const nextEnergyTotal = grandBonusEnergyRef.current + energyGain;
            onAddGrandBonusEnergyRef.current(energyGain);
            if (nextEnergyTotal >= GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET) {
              grandBonusEnergyRef.current =
                nextEnergyTotal % GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET;
              soundEngine.playChestSparkle();
              setHelperNotice('GRAND BONUS PENUH! +1 Tiket Kota 3D!');
            } else {
              grandBonusEnergyRef.current = nextEnergyTotal;
            }

            if (world.isFeverActive && !prevFeverActiveRef.current) {
              prevFeverActiveRef.current = true;
              soundEngine.playFeverStart();
              setHelperNotice('OVERCLOCK FEVER 2x AKTIF! Skor ganda + Magnet aktif!');
            } else if (!world.isFeverActive) {
              prevFeverActiveRef.current = false;
            }

            if (!dailyChallengeDoneRef.current) {
              const dc = dailyChallengeRef.current;
              const currentProgress =
                dc.targetType === 'merges'
                  ? nextMerges
                  : dc.targetType === 'combo'
                    ? combo
                    : scoreRef.current;
              if (currentProgress >= dc.targetValue) {
                dailyChallengeDoneRef.current = true;
                onCompleteDailyChallengeRef.current(dc.rewardCoins, dc.rewardShakes);
                awardScoreAndBonuses(dc.rewardScore);
                soundEngine.playNewDiscovery();
                setHelperNotice(
                  `${dc.title} Tuntas! +${dc.rewardCoins} Koin & +${dc.rewardShakes} Guncang!`
                );
              }
            }

            const isNewDiscovery = !unlockedRef.current.has(newTier);
            if (isNewDiscovery) {
              unlockedRef.current.add(newTier);
              setDiscoveryBanner(newTier);
              setSessionNewTiers((prev) =>
                prev.includes(newTier) ? prev : [...prev, newTier]
              );
              soundEngine.playNewDiscovery();
            }

            const earnedBadges: BadgeId[] = [];
            if (nextMerges === 1) earnedBadges.push('first_merge');
            if (combo >= 3) earnedBadges.push('combo_3');
            if (newTier >= 6) earnedBadges.push('reach_blender');
            if (newTier >= 10) earnedBadges.push('reach_pc');
            if (newTier >= 11 || isDoubleSmartHome) earnedBadges.push('reach_smarthome');
            if (scoreRef.current >= 1000) earnedBadges.push('score_1000');

            const currentLvNow = activeLevelRef.current;
            if (bossTrackedLevelRef.current !== currentLvNow) {
              bossTrackedLevelRef.current = currentLvNow;
              bossMergesRef.current = 0;
              setBossMergesDone(0);
            }
            const bossSpec = getBossChallenge(currentLvNow);
            if (bossSpec && bossCompletedLevelRef.current !== currentLvNow) {
              const nextBossMerges = bossMergesRef.current + 1;
              bossMergesRef.current = nextBossMerges;
              setBossMergesDone(nextBossMerges);

              if (nextBossMerges >= bossSpec.targetMerges) {
                bossCompletedLevelRef.current = currentLvNow;
                setBossCompletedLevel(currentLvNow);
                earnedBadges.push(bossSpec.badgeId);
                setBombsLeft((b) => Math.min(9, b + bossSpec.rewardBombs));
                awardScoreAndBonuses(bossSpec.rewardScore);
                soundEngine.playNewDiscovery();
                setHelperNotice(
                  `${bossSpec.title} Tuntas! +${bossSpec.rewardBombs} Bom, +${bossSpec.rewardScore} Poin & Lencana!`
                );
              }
            }

            onProgressUpdate({
              newTierDiscovered: isNewDiscovery ? newTier : undefined,
              mergesIncrement: 1,
              unlockedBadges: earnedBadges.length > 0 ? earnedBadges : undefined,
            });
          },
          onGameOver: () => {
            if (!reviveUsedRef.current) {
              reviveUsedRef.current = true;
              const champProduct = pickRandomShopeeGift(
                showcaseItemsRef.current,
                maxTierRef.current,
                preferredCategoryRef.current,
                'direct_link'
              );
              setReviveOffer({
                product: champProduct,
                linkClicked: false,
                trackingElapsedMs: 0,
              });
              soundEngine.playButton();
              return;
            }
            soundEngine.playGameOver();
            onFinishRun(scoreRef.current, maxTierRef.current, mergesRef.current);
          },
        });

        setComboDisplay(world.currentCombo);
        setAvailableGiftsCount(world.giftOrbs.length);
        const nextFeverSec = Math.ceil(world.feverRemainingSec);
        if (nextFeverSec !== feverSecRef.current) {
          feverSecRef.current = nextFeverSec;
          setFeverRemainingSec(nextFeverSec);
        }
        const nextFeverPct = Math.round(world.feverChargeRatio * 20) * 5;
        if (nextFeverPct !== feverPctRef.current) {
          feverPctRef.current = nextFeverPct;
          setFeverPct(nextFeverPct);
        }
        const nextNearMissPct = Math.round(world.dangerProgress * 20) * 5;
        if (nextNearMissPct !== nearMissPctRef.current) {
          nearMissPctRef.current = nextNearMissPct;
          setNearMissPct(nextNearMissPct);
        }
        if (!world.isFeverActive) {
          prevFeverActiveRef.current = false;
        }
        const nextComboPct = Math.round(world.comboTimerRatio * 25) * 4;
        if (nextComboPct !== comboPctRef.current) {
          comboPctRef.current = nextComboPct;
          setComboRatio(nextComboPct);
        }
        soundEngine.setFlowState({
          isFever: world.isFeverActive,
          combo: world.currentCombo,
          danger: world.dangerProgress,
        });
      }

      if (isVisible) {
        const isActivelyStrolling =
          gameState === 'PLAYING' && !modalPaused && !activeGift && !reviveOffer;
        cityTimeRef.current += isActivelyStrolling ? dt : dt * 0.25;
        const targetSpeed = isActivelyStrolling
          ? 1 + Math.min(1.2, world.currentCombo * 0.25)
          : gameState === 'TITLE_MENU'
            ? 0.55
            : 0;
        citySpeedMultRef.current +=
          (targetSpeed - citySpeedMultRef.current) * Math.min(1, dt * 3.2);
        if (isActivelyStrolling || gameState === 'TITLE_MENU') {
          cityScrollXRef.current += dt * 20 * citySpeedMultRef.current;
        }
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderPhysicsScene(
          ctx,
          world,
          aimXRef.current,
          currentTierRef.current,
          canDropRef.current,
          gameState === 'PLAYING',
          {
            active: bombModeRef.current,
            x: bombPosRef.current.x,
            y: bombPosRef.current.y,
          },
          {
            gameLevel: activeLevelRef.current,
            timeSec: cityTimeRef.current,
            scrollX: cityScrollXRef.current,
            speedMultiplier: citySpeedMultRef.current,
            skinId: selectedSkinRef.current,
          }
        );
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    gameState,
    isVisible,
    modalPaused,
    activeGift,
    reviveOffer,
    awardScoreAndBonuses,
    onFinishRun,
    onProgressUpdate,
  ]);

  const updateAimFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaledX = ((clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    const scaledY = ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    aimXRef.current = worldRef.current.clampDropX(scaledX, currentTierRef.current);
    bombPosRef.current = { x: scaledX, y: scaledY };
  };

  const [pendingWheelGift, setPendingWheelGift] = useState(false);

  const openGiftModal = (
    preferredTier?: number,
    forceSourceMode?: GiftPoolSourceMode
  ) => {
    soundEngine.playNewDiscovery();
    const roll = Math.random();
    let rewardLabel = '+80 Poin Bonus!';
    if (roll < 0.35) {
      setBombsLeft((b) => Math.min(9, b + 1));
      rewardLabel = '+1 Bom Ledak Dekat!';
    } else if (roll < 0.65) {
      setZapsLeft((z) => Math.min(9, z + 1));
      rewardLabel = '+1 Gabung Kilat!';
    } else {
      awardScoreAndBonuses(80);
    }
    const product = pickRandomShopeeGift(
      showcaseItems,
      preferredTier,
      preferredCategory,
      forceSourceMode
    );
    visitStartedAtRef.current = null;
    leftTabRef.current = false;
    onProgressUpdate({ giftsOpenedIncrement: 1 });
    setActiveGift({
      product,
      rewardLabel,
      linkClicked: false,
      visitVerified: false,
      checkoutBonusClaimed: false,
      tooFastHint: false,
      trackingElapsedMs: 0,
    });
  };

  useEffect(() => {
    if (pendingShopeeCrateTrigger > 0) {
      onClearShopeeCrateTrigger();
      openGiftModal(undefined, 'direct_link');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingShopeeCrateTrigger]);

  const handleGiftProductClick = () => {
    if (!activeGift) return;
    soundEngine.unlock();
    visitStartedAtRef.current = Date.now();
    leftTabRef.current = false;

    if (!activeGift.linkClicked) {
      soundEngine.playButton();
      setActiveGift((prev) =>
        prev
          ? { ...prev, linkClicked: true, tooFastHint: false, trackingElapsedMs: 0 }
          : null
      );
    } else {
      setActiveGift((prev) =>
        prev ? { ...prev, tooFastHint: false, trackingElapsedMs: 0 } : null
      );
    }
  };

  const handleCanvasAction = () => {
    if (gameState !== 'PLAYING' || !isVisible || modalPaused || activeGift || reviveOffer) {
      return;
    }

    if (bombModeRef.current) {
      if (bombsLeft <= 0) {
        setBombMode(false);
        return;
      }
      const { points } = worldRef.current.detonateBombAt(
        bombPosRef.current.x,
        bombPosRef.current.y
      );
      soundEngine.playBombBlast();
      awardScoreAndBonuses(points);
      setBombsLeft((b) => Math.max(0, b - 1));
      setBombMode(false);
      setAvailableGiftsCount(worldRef.current.giftOrbs.length);
      return;
    }

    const collectedGift = worldRef.current.collectGiftOrbAt(
      bombPosRef.current.x,
      bombPosRef.current.y
    );
    if (collectedGift) {
      setAvailableGiftsCount(worldRef.current.giftOrbs.length);
      openGiftModal(collectedGift.tierLevel);
      return;
    }

    if (!canDropRef.current) return;

    canDropRef.current = false;
    const droppedTier = currentTierRef.current;
    worldRef.current.spawnDrop(droppedTier, aimXRef.current);
    soundEngine.playDrop();

    if (!unlockedRef.current.has(droppedTier)) {
      unlockedRef.current.add(droppedTier);
      onProgressUpdate({ newTierDiscovered: droppedTier });
    }

    const upcoming = nextTierRef.current;
    const afterUpcoming = pickDropTierForLevel(activeLevelRef.current);
    setCurrentTier(upcoming);
    setNextTier(afterUpcoming);

    const cooldownMs = getLevelSpec(activeLevelRef.current).dropCooldownMs;
    dropCooldownRef.current = window.setTimeout(() => {
      canDropRef.current = true;
    }, cooldownMs);
  };

  const handleQuickMerge = () => {
    soundEngine.unlock();
    if (gameState !== 'PLAYING' || zapsLeft <= 0) return;

    const result = worldRef.current.triggerQuickMerge();
    if (!result.merged || !result.newTier || !result.points) {
      soundEngine.playButton();
      setHelperNotice('Belum ada pasangan kembar di toples.');
      return;
    }

    soundEngine.playZapMerge();
    citySpeedMultRef.current = Math.min(3.5, Math.max(citySpeedMultRef.current, 2.2));
    awardScoreAndBonuses(result.points);
    onEarnCoinsRef.current(Math.max(1, Math.floor(result.newTier / 2)));

    const nextMerges = mergesRef.current + 1;
    mergesRef.current = nextMerges;
    setMergesCount(nextMerges);

    const nextMax = Math.max(maxTierRef.current, result.newTier);
    maxTierRef.current = nextMax;
    setMaxTierReached(nextMax);

    if (!dailyChallengeDoneRef.current) {
      const dc = dailyChallengeRef.current;
      const currentProgress =
        dc.targetType === 'merges'
          ? nextMerges
          : dc.targetType === 'combo'
            ? worldRef.current.currentCombo
            : scoreRef.current;
      if (currentProgress >= dc.targetValue) {
        dailyChallengeDoneRef.current = true;
        onCompleteDailyChallengeRef.current(dc.rewardCoins, dc.rewardShakes);
        awardScoreAndBonuses(dc.rewardScore);
        soundEngine.playNewDiscovery();
        setHelperNotice(
          `${dc.title} Tuntas! +${dc.rewardCoins} Koin & +${dc.rewardShakes} Guncang!`
        );
      }
    }

    const isNew = !unlockedRef.current.has(result.newTier);
    if (isNew) {
      unlockedRef.current.add(result.newTier);
      setDiscoveryBanner(result.newTier);
      soundEngine.playNewDiscovery();
    }

    onProgressUpdate({
      newTierDiscovered: isNew ? result.newTier : undefined,
      mergesIncrement: 1,
    });
    setZapsLeft((z) => Math.max(0, z - 1));
  };

  const handleShakeJar = () => {
    soundEngine.unlock();
    if (gameState !== 'PLAYING' || shakesLeft <= 0 || activeGift) return;
    worldRef.current.shakeJar();
    soundEngine.playBounce(340);
    setShakesLeft((s) => Math.max(0, s - 1));
    setHelperNotice('Toples diguncang! Gadget bergeser & waktu luapan berkurang.');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    updateAimFromPointer(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    soundEngine.unlock();
    updateAimFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    updateAimFromPointer(e.clientX, e.clientY);
    handleCanvasAction();
  };

  const handleSaveOnlineAtGameOver = async () => {
    if (!currentUser) {
      onOpenRecords();
      return;
    }
    setOnlineSyncState('saving');
    try {
      await onSubmitRunOnline(score, maxTierReached, mergesCount);
      setOnlineSyncState('saved');
    } catch {
      setOnlineSyncState('error');
    }
  };

  const handleWhatsAppShare = () => {
    const now = Date.now();
    if (now - lastShareAtRef.current < 1200) return;
    lastShareAtRef.current = now;

    soundEngine.playNewDiscovery();
    const nextScore = scoreRef.current + 10;
    scoreRef.current = nextScore;
    setScore(nextScore);
    setShareCount((c) => c + 1);
    onShareBonus(nextScore);
    if (onlineSyncState === 'saved') {
      setOnlineSyncState('idle');
    }
  };

  const gameShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ''}`
      : '';
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Aku baru cetak skor ${score.toLocaleString(
      'id-ID'
    )} poin di GadgetAffiliate! Pakai link undanganku buat dapat Bonus Starter (+2 Bom, +1 Guncang, +150 Poin): ${gameShareUrl}`
  )}`;

  const handleShareScoreCard = async () => {
    if (cardBusy) return;
    soundEngine.playButton();
    setCardBusy(true);
    try {
      const result = await shareOrDownloadScoreCard({
        score,
        level: activeLevel,
        maxTier: maxTierReached,
        merges: mergesCount,
        referralCode,
      });
      setCardStatusText(
        result === 'shared'
          ? 'Kartu Juara siap dibagikan!'
          : 'Kartu Juara (PNG) tersimpan ke perangkat!'
      );
    } catch {
      setCardStatusText('Gagal membuat kartu gambar.');
    } finally {
      setCardBusy(false);
    }
  };

  const cycleStartMusic = () => {
    soundEngine.unlock();
    const idx = MUSIC_TRACKS.findIndex((t) => t.id === preferredStartTrack);
    const next = MUSIC_TRACKS[(idx + 1) % MUSIC_TRACKS.length];
    setActiveTrackId(next.id);
    onSelectStartTrack(next.id);
  };

  const discoveredSpec = discoveryBanner ? getFruitTier(discoveryBanner) : null;
  const activeBoss = getBossChallenge(activeLevel);
  const activeChampion = top10Entries[0];
  const champPromoProd = activeChampion?.shopProducts?.[0];
  const flashDealUrl = champPromoProd
    ? champPromoProd.customUrl
    : activeChampion?.adUrl ||
      resolveAffiliateLink(SHOPEE_FEATURED_ITEMS[0], 'flash_juara1');

  const xpNeeded = getPointsNeededForLevel(activeLevel);
  const xpPct =
    activeLevel >= MAX_GAME_LEVEL
      ? 100
      : Math.min(100, (activeLevelXp / Math.max(1, xpNeeded)) * 100);
  const lobbyLevel = startFromLevelOne ? 1 : savedGameLevel;
  const missionAlert = checkInStatus.canClaimToday || !dailyChallengeDone;

  const tenthBestScore = top10Entries.length >= 10 ? top10Entries[9].bestScore : 0;
  const microGoalText =
    bestScore > 0 && score < bestScore
      ? `Kurang ${(bestScore - score + 1).toLocaleString('id-ID')} poin salip Rekor Pribadi!`
      : tenthBestScore > 0 && score < tenthBestScore
        ? `Kurang ${(tenthBestScore - score + 1).toLocaleString('id-ID')} poin rebut Top 10 & pasang link!`
        : top10Entries.length < 10
          ? 'Peluang Emas! Kirim skor akhir untuk masuk Top 10 & pasang link Shopee!'
          : `Tinggal ${Math.max(1, xpNeeded - activeLevelXp).toLocaleString('id-ID')} XP ke Level ${activeLevel + 1}!`;

  return (
    <section
      aria-label="Arena Permainan GadgetAffiliate"
      className="flex-1 min-h-0 flex flex-col justify-between px-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] gap-1.5 overflow-hidden select-none"
    >
      {/* 1. UNIFIED GAME TOP HUD + CORNER ICON CLUSTER */}
      <header className="shrink-0 space-y-1.5">
        <div className="flex items-center justify-between gap-1.5">
          {/* Left: Coin Wallet + Grand Bonus 3D Ticket Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCoinShop}
              title="Buka Toko Koin & Skin Toples"
              className={`arcade-btn arcade-btn-amber min-h-[38px] px-2.5 py-1 rounded-2xl inline-flex items-center gap-1 cursor-pointer shrink-0 transition-transform ${
                coinBounce ? 'scale-110' : ''
              }`}
            >
              <Coins className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
              <span className="font-display text-sm font-extrabold tabular-nums">
                {coins.toLocaleString('id-ID')}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenHangar}
              title="Masuk Kota 3D Grand Bonus"
              className="arcade-btn arcade-btn-sky min-h-[38px] px-2 py-1 rounded-2xl inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Ticket className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-black tabular-nums">
                3D:{grandBonusTickets}
              </span>
            </button>
          </div>

          {/* Right: Corner Game Hub Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={onOpenMissions}
              aria-label="Markas Misi & Check-In"
              title="Misi, Check-In & Musik"
              className="arcade-btn arcade-btn-purple min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer relative"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              {missionAlert && (
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenShowcase}
              aria-label="Etalase Juara Top 10"
              title="Etalase Produk Juara (+20 Koin)"
              className="arcade-btn arcade-btn-sky min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
            >
              <Crown className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenAlbum}
              aria-label="Koleksi 11 Gadget & Shopee"
              title="Koleksi Gadget"
              className="arcade-btn arcade-btn-emerald min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenRecords}
              aria-label="Papan Juara Top 10"
              title="Juara Top 10"
              className="arcade-btn arcade-btn-orange min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              title={soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
              className="arcade-btn arcade-btn-stone min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-orange-600" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-400" aria-hidden="true" />
              )}
            </button>

            {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
              <button
                type="button"
                aria-label={gameState === 'PAUSED' ? 'Lanjutkan' : 'Jeda'}
                title={gameState === 'PAUSED' ? 'Lanjutkan' : 'Jeda'}
                onClick={() => {
                  soundEngine.playButton();
                  onPauseToggle();
                }}
                className="arcade-btn arcade-btn-stone min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
              >
                {gameState === 'PAUSED' ? (
                  <Play className="w-4 h-4 text-emerald-600 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4 text-stone-800" aria-hidden="true" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenPlayStoreInfo}
                aria-label="Info Game & Privasi"
                title="Info Game, Intro & Privasi"
                className="arcade-btn arcade-btn-stone min-h-[38px] min-w-[38px] px-2 rounded-2xl inline-flex items-center justify-center cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Active Gameplay Score + Level Kota + Next Strip */}
        {gameState !== 'TITLE_MENU' && (
          <div className="rounded-2xl bg-white/90 backdrop-blur-xs border-2 border-sky-200 px-3 py-1.5 shadow-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-display text-2xl font-extrabold text-stone-900 tabular-nums leading-none">
                    {score.toLocaleString('id-ID')}
                  </span>
                  {comboDisplay >= 2 && gameState === 'PLAYING' && (
                    <span className="text-xs font-extrabold text-orange-600 tabular-nums animate-pop-bounce">
                      KOMBO x{comboDisplay}!
                    </span>
                  )}
                  {feverRemainingSec > 0 && gameState === 'PLAYING' && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-stone-950 text-[10px] font-extrabold tabular-nums animate-pulse">
                      OVERCLOCK 2x · {feverRemainingSec}d
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-extrabold text-emerald-700 truncate tabular-nums">
                  Lv. {activeLevel.toLocaleString('id-ID')} · {getCityThemeForLevel(activeLevel).name} ({getLevelRankInfo(activeLevel).rankTitle})
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-sky-50 border border-sky-200"
                  title={`Berikutnya: ${getFruitTier(nextTier).name}`}
                >
                  <FruitAvatar tierLevel={nextTier} size={26} happy />
                  <div className="leading-tight">
                    <p className="text-[9px] font-bold text-stone-500">NEXT</p>
                    <p className="text-[10px] font-extrabold text-stone-800 max-w-[52px] truncate">
                      {getFruitTier(nextTier).name.split(' ')[0]}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Mulai Ulang"
                  title="Mulai Ulang"
                  onClick={() => {
                    soundEngine.playButton();
                    resetArenaState();
                    onRestartGame();
                  }}
                  className="arcade-btn arcade-btn-stone min-h-[34px] min-w-[34px] rounded-xl inline-flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-stone-700" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-black text-sky-700 shrink-0 tabular-nums">
                  LV.{activeLevel}
                </span>
                <div className="flex-1 h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-[9px] font-black shrink-0 tabular-nums ${
                    feverRemainingSec > 0 ? 'text-orange-600' : 'text-amber-700'
                  }`}
                >
                  {feverRemainingSec > 0 ? `2x ${feverRemainingSec}d` : `FEVER ${feverPct}%`}
                </span>
                <div className="flex-1 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      feverRemainingSec > 0
                        ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'
                        : 'bg-gradient-to-r from-amber-300 to-amber-500'
                    }`}
                    style={{ width: `${feverPct}%` }}
                  />
                </div>
              </div>
            </div>

            {comboRatio > 0 && gameState === 'PLAYING' ? (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-orange-600 shrink-0">
                  KOMBO
                </span>
                <div className="flex-1 h-1.5 bg-orange-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-600 rounded-full transition-all duration-75"
                    style={{ width: `${comboRatio}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-[10px] font-bold text-stone-600 truncate tabular-nums">
                {microGoalText}
              </p>
            )}

            {activeBoss && gameState === 'PLAYING' && (
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-purple-900 bg-purple-100/90 border border-purple-300 rounded-lg px-2 py-0.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <Swords className="w-3 h-3 text-purple-600 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {bossCompletedLevel === activeBoss.level
                      ? `${activeBoss.title} Tuntas!`
                      : `${activeBoss.title}: ${Math.min(
                          bossMergesDone,
                          activeBoss.targetMerges
                        )}/${activeBoss.targetMerges}`}
                  </span>
                </span>
                <span className="text-purple-700 shrink-0">+1 Bom</span>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 2. EXPANDING CENTRAL PHYSICS ARENA (Fills remaining height, zero scroll) */}
      <div className="flex-1 min-h-0 relative flex items-center justify-center">
        <div
          className={`relative w-full h-full rounded-[26px] border-[3px] shadow-md overflow-hidden flex items-center justify-center bg-sky-50 transition-colors ${
            feverRemainingSec > 0 ? 'border-amber-400 ring-2 ring-amber-300/60' : 'border-sky-300'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="block touch-none cursor-crosshair select-none max-h-full max-w-full w-auto h-full"
            style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
          />

          {/* Bomb Aim Banner */}
          {bombMode && gameState === 'PLAYING' && (
            <div className="absolute top-2.5 left-2.5 right-2.5 arcade-btn-orange border-2 border-orange-800 rounded-2xl px-3 py-2 shadow-md flex items-center justify-between gap-2 animate-pop-bounce">
              <p className="text-xs font-extrabold leading-snug">
                Ketuk dalam toples untuk ledakkan area!
              </p>
              <button
                type="button"
                onClick={() => setBombMode(false)}
                className="px-2.5 py-1 rounded-xl bg-white/25 hover:bg-white/35 text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          {/* Helper Notice Toast */}
          {helperNotice && !bombMode && gameState === 'PLAYING' && (
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 bg-amber-400 border-2 border-amber-700 text-stone-950 rounded-2xl px-3 py-1.5 text-center text-xs font-extrabold shadow-md animate-pop-bounce">
              {helperNotice}
            </div>
          )}

          {/* Near-Miss Tension Alert ("Nyaris Penuh!") */}
          {nearMissPct >= 42 && !bombMode && !helperNotice && !discoveredSpec && gameState === 'PLAYING' && (
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 bg-rose-600/95 border-2 border-rose-200 text-white rounded-2xl px-3 py-1.5 text-center text-[11px] font-extrabold shadow-md animate-pulse">
              NYARIS PENUH ({nearMissPct}%)! Gabung gadget atas atau pakai Guncang/Bom!
            </div>
          )}

          {/* New Gadget Discovered Toast */}
          {discoveredSpec && !bombMode && gameState === 'PLAYING' && (
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 arcade-panel rounded-2xl p-2.5 flex items-center gap-2.5 animate-pop-bounce">
              <FruitAvatar tierLevel={discoveredSpec.level} size={40} happy />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold text-emerald-700 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Koleksi Baru Terbuka!</span>
                </p>
                <p className="font-display text-sm font-extrabold text-stone-900 truncate">
                  {discoveredSpec.name}
                </p>
              </div>
            </div>
          )}

          {/* UNIFIED GAME LOBBY OVERLAY (TITLE_MENU) */}
          {gameState === 'TITLE_MENU' && (
            <div className="absolute inset-0 bg-gradient-to-b from-sky-200/75 via-amber-50/75 to-orange-100/85 backdrop-blur-[1px] flex flex-col items-center justify-between p-3 sm:p-4 text-center">
              {/* Floating Animated Arcade Sparkles */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute top-3 left-4 text-amber-400/80 animate-float-slow">
                  <Star className="w-6 h-6 fill-amber-300" />
                </div>
                <div className="absolute top-8 right-5 text-sky-500/70 animate-float-reverse">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>

              {/* Hero Logo & Mascots */}
              <div className="relative z-10 w-full flex flex-col items-center pt-1">
                <div className="flex items-center justify-center -space-x-2 mb-1">
                  <div className="animate-hero-bounce" style={{ animationDelay: '0s' }}>
                    <FruitAvatar tierLevel={4} size={44} happy />
                  </div>
                  <div className="animate-hero-bounce" style={{ animationDelay: '0.18s' }}>
                    <FruitAvatar tierLevel={5} size={52} happy />
                  </div>
                  <div className="animate-hero-bounce" style={{ animationDelay: '0.36s' }}>
                    <FruitAvatar tierLevel={9} size={58} happy />
                  </div>
                </div>
                <h1 className="mt-0.5">
                  <GadgetFliateWordmark variant="lobby" />
                </h1>
                <div className="mt-1 flex items-center justify-center gap-1.5 flex-wrap">
                  <p className="text-[11px] font-extrabold text-emerald-800 tabular-nums">
                    Lv. {lobbyLevel} · {getCityThemeForLevel(lobbyLevel).name} · Rekor {bestScore.toLocaleString('id-ID')}
                  </p>
                  {isVipBuyerActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[9px] font-black shadow-xs">
                      <Crown className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>VIP Pembeli</span>
                    </span>
                  )}
                </div>
                {savedGameLevel > 1 && (
                  <button
                    type="button"
                    onClick={() => setStartFromLevelOne((v) => !v)}
                    className="mt-0.5 text-[10px] font-extrabold text-sky-700 hover:underline cursor-pointer"
                  >
                    {startFromLevelOne
                      ? `Lanjut Rekor Lv. ${savedGameLevel}`
                      : `Ganti Main Santai dari Lv. 1 (Rekor Lv. ${highestLevel})`}
                  </button>
                )}

                {/* Lobby Progress Trigger to 10-Tier 100K-1M Reward Ladder */}
                <button
                  type="button"
                  onClick={onOpenMilestones}
                  className="mt-1.5 w-full max-w-[340px] rounded-xl bg-white/95 hover:bg-white border-2 border-amber-300 px-2.5 py-1.5 text-left shadow-xs cursor-pointer transition-transform active:scale-[0.99] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
                    <span className="inline-flex items-center gap-1 text-orange-600">
                      <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {milestoneSummary.claimableTiers.length > 0
                          ? `Klaim ${milestoneSummary.claimableTiers.length} Hadiah Tangga!`
                          : `Tangga Hadiah · Lv.${milestoneSummary.currentUnlockedTier}/10`}
                      </span>
                    </span>
                    <span className="text-stone-700 tabular-nums">
                      {milestoneSummary.lifetimePoints.toLocaleString('id-ID')} /{' '}
                      {(milestoneSummary.nextTierSpec?.targetPoints ?? 1_000_000).toLocaleString(
                        'id-ID'
                      )}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-amber-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 rounded-full transition-all duration-300"
                      style={{ width: `${milestoneSummary.progressInStepPct}%` }}
                    />
                  </div>
                </button>
              </div>

              {/* Compact Setup Capsule: Kategori Hadiah + 1-Tap Musik */}
              <div className="relative z-10 w-full max-w-[340px] rounded-2xl bg-white/90 border-2 border-sky-200 p-2.5 shadow-sm space-y-2 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-stone-800 inline-flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
                    <span>Kategori Peti Hadiah</span>
                  </span>
                  <button
                    type="button"
                    onClick={cycleStartMusic}
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg cursor-pointer"
                    title="Ganti Musik Latar"
                  >
                    <Music className="w-3 h-3" aria-hidden="true" />
                    <span className="max-w-[92px] truncate">
                      {getMusicTrackSpec(preferredStartTrack).title}
                    </span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const activeCat = preferredCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onSelectCategory(cat)}
                        className={`min-h-[30px] px-1.5 py-1 rounded-xl text-[10px] font-extrabold truncate cursor-pointer border transition-colors ${
                          activeCat
                            ? 'bg-sky-600 border-sky-700 text-white shadow-xs'
                            : 'bg-stone-50 hover:bg-sky-50 border-stone-200 text-stone-700'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA + 4 Tactile Corner Feature Shortcuts */}
              <div className="relative z-10 w-full max-w-[340px] space-y-2 pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.setTrack(preferredStartTrack, true);
                    setActiveTrackId(preferredStartTrack);
                    soundEngine.playButton();
                    onStartGame();
                  }}
                  className="arcade-btn arcade-btn-orange animate-start-pulse w-full min-h-[50px] px-6 py-2 rounded-2xl font-display text-lg font-extrabold tracking-wide inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-16 bg-white/35 blur-[2px] animate-shimmer-sweep"
                  />
                  <Play className="w-5 h-5 fill-current relative z-10" aria-hidden="true" />
                  <span className="relative z-10">MAIN SEKARANG!</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenHangar}
                  className="arcade-btn arcade-btn-purple w-full min-h-[42px] px-3 py-1.5 rounded-2xl text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Compass className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {goldenHourActive ? 'KOTA 3D · JAM EMAS 2x!' : 'KOTA 3D · GRAND BONUS'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    {goldenHourActive && goldenHourText && (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-stone-950 text-[9px] font-black tabular-nums">
                        {goldenHourText}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/20 text-[10px] font-black tabular-nums">
                      <Ticket className="w-3 h-3 text-amber-300" aria-hidden="true" />
                      <span>{grandBonusTickets}</span>
                    </span>
                  </span>
                </button>

                <div className="grid grid-cols-5 gap-1">
                  <button
                    type="button"
                    onClick={onOpenMissions}
                    className="arcade-btn arcade-btn-purple min-h-[44px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer relative"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[9px] font-extrabold leading-none">Misi</span>
                    {missionAlert && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCoinShop}
                    className="arcade-btn arcade-btn-amber min-h-[44px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-900" aria-hidden="true" />
                    <span className="text-[9px] font-extrabold leading-none">Toko</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenShowcase}
                    className="arcade-btn arcade-btn-sky min-h-[44px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[9px] font-extrabold leading-none">Etalase</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAlbum}
                    className="arcade-btn arcade-btn-emerald min-h-[44px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[9px] font-extrabold leading-none">Koleksi</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenRecords}
                    className="arcade-btn arcade-btn-orange min-h-[44px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[9px] font-extrabold leading-none">Top 10</span>
                  </button>
                </div>

                <CreatorCredit variant="lobby" />
              </div>
            </div>
          )}

          {/* PAUSED Overlay */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs flex flex-col items-center justify-center p-5 text-center">
              <div className="arcade-panel rounded-3xl p-5 w-full max-w-[300px] animate-pop-bounce space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-stone-900">
                    Permainan Dijeda
                  </h2>
                  <p className="mt-1 text-xs text-stone-600">
                    Semua gadget &amp; progresmu aman di dalam toples.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      onPauseToggle();
                    }}
                    className="arcade-btn arcade-btn-orange min-h-[48px] px-6 py-2 rounded-2xl font-display font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Lanjutkan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      resetArenaState();
                      onRestartGame();
                    }}
                    className="arcade-btn arcade-btn-stone min-h-[44px] px-6 py-2 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Ulang Dari Awal</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME_OVER Celebration Overlay */}
          {gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center overflow-y-auto">
              <div className="arcade-panel rounded-3xl p-4 w-full max-w-[330px] animate-pop-bounce my-auto">
                <div className="flex justify-center mb-1.5">
                  <FruitAvatar tierLevel={maxTierReached} size={58} happy />
                </div>
                <h2 className="font-display text-xl font-extrabold text-stone-900">
                  Ronde Selesai!
                </h2>
                <p className="text-[11px] font-semibold text-stone-500">
                  Tertinggi: {getFruitTier(maxTierReached).name} · {mergesCount} gabungan
                </p>

                <div className="mt-2.5 py-2.5 px-3 rounded-2xl bg-amber-100/80 border-2 border-amber-300">
                  <p className="text-[11px] font-bold text-stone-600">Skor Akhir</p>
                  <p className="font-display text-3xl font-extrabold text-orange-600 tabular-nums">
                    {score.toLocaleString('id-ID')}
                  </p>
                  {score > 0 && score >= bestScore && (
                    <p className="mt-0.5 text-[11px] font-extrabold text-emerald-700 inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Rekor Pribadi Baru!</span>
                    </p>
                  )}
                </div>

                {sessionNewTiers.length > 0 && (
                  <p className="mt-2 text-xs font-extrabold text-emerald-700">
                    +{sessionNewTiers.length} koleksi baru terbuka!
                  </p>
                )}

                <div className="mt-3 flex flex-col gap-2">
                  {!spinUsedThisRun && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButton();
                        setShowSpinModal(true);
                      }}
                      className="arcade-btn arcade-btn-purple min-h-[44px] px-4 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Putar Roda Keberuntungan (Gratis!)</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <a
                      href={whatsappShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleWhatsAppShare}
                      className="arcade-btn arcade-btn-emerald min-h-[42px] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">Share WA (+10)</span>
                    </a>

                    <button
                      type="button"
                      disabled={cardBusy}
                      onClick={handleShareScoreCard}
                      className="arcade-btn arcade-btn-sky min-h-[42px] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImageDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {cardBusy ? 'Membuat...' : 'Kartu PNG'}
                      </span>
                    </button>
                  </div>
                  {(shareCount > 0 || cardStatusText) && (
                    <p className="text-[11px] font-bold text-emerald-700">
                      {cardStatusText || `Bonus share WA: +${shareCount * 10} poin!`}
                    </p>
                  )}

                  {onlineSyncState === 'saved' ? (
                    <p className="py-1 text-xs font-extrabold text-emerald-700">
                      Skor terkirim ke Top 10 Bulan Ini!
                    </p>
                  ) : (
                    <button
                      type="button"
                      disabled={onlineSyncState === 'saving'}
                      onClick={handleSaveOnlineAtGameOver}
                      className="arcade-btn arcade-btn-amber min-h-[42px] px-4 py-1.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {currentUser
                          ? onlineSyncState === 'saving'
                            ? 'Mengirim Skor...'
                            : 'Kirim ke Top 10 Bulanan'
                          : 'Masuk & Kirim Skor Online'}
                      </span>
                    </button>
                  )}

                  {milestoneSummary.claimableTiers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButton();
                        onOpenMilestones();
                      }}
                      className="arcade-btn arcade-btn-amber min-h-[42px] px-4 py-1.5 rounded-2xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer animate-pop-bounce"
                    >
                      <Crown className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        Klaim Hadiah {milestoneSummary.claimableTiers[0].targetPoints.toLocaleString('id-ID')} Poin!
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      resetArenaState();
                      onRestartGame();
                    }}
                    className="arcade-btn arcade-btn-orange min-h-[48px] px-6 py-2 rounded-2xl font-display text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Main Lagi</span>
                  </button>
                </div>

                <CreatorCredit variant="compact" />
              </div>
            </div>
          )}

          {/* Second-Chance Top-10 Revive Overlay ("Selamatkan Toples!") */}
          {reviveOffer && gameState === 'PLAYING' && (
            <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center overflow-y-auto z-20">
              <div className="arcade-panel rounded-3xl p-4 w-full max-w-[330px] animate-pop-bounce my-auto space-y-3">
                <div className="flex justify-center">
                  <FruitAvatar tierLevel={reviveOffer.product.tierLevel} size={54} happy />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[10px] font-black text-rose-700">
                    <Flame className="w-3 h-3" aria-hidden="true" />
                    <span>TOPLES PENUH! KESEMPATAN KEDUA</span>
                  </span>
                  <h2 className="mt-1 font-display text-xl font-black text-stone-900">
                    Selamatkan Skor {score.toLocaleString('id-ID')}?
                  </h2>
                  <p className="text-[11px] font-semibold text-stone-600 mt-0.5">
                    Ledakkan gadget paling atas + aktifkan Overclock 2x!
                  </p>
                </div>

                {/* Top 10 Sponsor Product for Free Save */}
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-3 text-left space-y-1.5">
                  <p className="text-[10px] font-black text-orange-700 uppercase">
                    Sponsor Penyelamatan · {reviveOffer.product.category}
                  </p>
                  <p className="font-display text-xs font-extrabold text-stone-900 line-clamp-2">
                    {reviveOffer.product.title}
                  </p>
                  {reviveOffer.linkClicked ? (
                    <div className="space-y-1">
                      <p className="text-[11px] font-extrabold text-amber-800">
                        Memeriksa kunjungan...{' '}
                        {Math.min(3.5, reviveOffer.trackingElapsedMs / 1000).toFixed(1)} / 3,5 dtk
                      </p>
                      <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all duration-150"
                          style={{
                            width: `${Math.min(
                              100,
                              (reviveOffer.trackingElapsedMs / PRODUCT_OPEN_MIN_MS) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <a
                      href={resolveAffiliateLink(
                        reviveOffer.product,
                        `revive_${reviveOffer.product.id}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playButton();
                        reviveStartedAtRef.current = Date.now();
                        setReviveOffer((prev) =>
                          prev ? { ...prev, linkClicked: true, trackingElapsedMs: 0 } : null
                        );
                      }}
                      className="arcade-btn arcade-btn-orange min-h-[44px] w-full px-3 py-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Cek Produk Juara &amp; Selamatkan (+150)</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>

                {coins >= 30 && !reviveOffer.linkClicked && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onSpendCoins(30)) {
                        executeReviveSave('coins');
                      }
                    }}
                    className="arcade-btn arcade-btn-amber min-h-[42px] w-full px-4 py-2 rounded-2xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Coins className="w-4 h-4" aria-hidden="true" />
                    <span>Atau Tebus 30 Koin — Lanjut Main!</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    reviveStartedAtRef.current = null;
                    setReviveOffer(null);
                    soundEngine.playGameOver();
                    onFinishRun(scoreRef.current, maxTierRef.current, mergesRef.current);
                  }}
                  className="w-full py-1.5 text-xs font-bold text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Tidak, Akhiri Ronde Ini
                </button>
              </div>
            </div>
          )}

          {/* Mystery Chest Opened Celebration Modal (Peti Harta Shopee) */}
          {activeGift && (
            <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center overflow-y-auto z-20">
              <div className="arcade-panel rounded-3xl p-4 w-full max-w-[330px] animate-pop-bounce my-auto">
                <div className="flex justify-center mb-1.5">
                  <FruitAvatar tierLevel={activeGift.product.tierLevel} size={58} happy />
                </div>
                <p className="text-[11px] font-extrabold text-amber-600 inline-flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Peti Harta Terbuka!</span>
                </p>
                <h2 className="mt-0.5 font-display text-xl font-extrabold text-stone-900">
                  {activeGift.rewardLabel}
                </h2>

                <div className="mt-3 p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 text-left space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                      {isExactDirectShopeeProductPage(activeGift.product.customUrl)
                        ? 'Link Produk Langsung'
                        : activeGift.product.sourceMode === 'category_wheel'
                          ? 'Peti Kategori & Roda'
                          : 'Peti Katalog Spesifik'}
                    </span>
                    <span className="text-stone-500 tabular-nums">
                      Unik {getUniqueGiftsSeenCount()}/{getTotalMixedGiftCatalogSize()}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-orange-700">
                    {activeGift.product.commissionLabel} · {activeGift.product.category}
                  </p>
                  {activeGift.product.promoLabel && (
                    <div className="px-2 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-extrabold flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{activeGift.product.promoLabel}</span>
                    </div>
                  )}
                  <p className="font-display text-sm font-extrabold text-stone-900">
                    {activeGift.product.title}
                  </p>
                  <p className="text-[11px] text-stone-600 line-clamp-2">
                    {activeGift.product.highlight}
                  </p>

                  {/* Live Product Open Tracker */}
                  <div className="p-2 rounded-xl bg-white border border-amber-200 space-y-1">
                    {activeGift.visitVerified ? (
                      <p className="text-xs font-extrabold text-emerald-700">
                        Produk Terverifikasi! +150 Poin &amp; +20 Koin masuk!
                      </p>
                    ) : activeGift.linkClicked ? (
                      <div className="space-y-1">
                        <p className="text-[11px] font-extrabold text-amber-800">
                          {`Melacak produk terbuka... ${Math.min(
                            3.5,
                            activeGift.trackingElapsedMs / 1000
                          ).toFixed(1)} / 3,5 dtk`}
                        </p>
                        <div className="w-full h-2 bg-amber-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-500 rounded-full transition-all duration-150"
                            style={{
                              width: `${Math.min(
                                100,
                                (activeGift.trackingElapsedMs / PRODUCT_OPEN_MIN_MS) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] font-bold text-orange-700">
                        Buka produk pilihan Juara di Shopee untuk klaim +150 Poin &amp; +20 Koin!
                      </p>
                    )}
                  </div>

                  <a
                    href={resolveAffiliateLink(
                      activeGift.product,
                      `kado_${activeGift.product.id}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    onClick={handleGiftProductClick}
                    className="arcade-btn arcade-btn-orange mt-1 min-h-[44px] w-full px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {activeGift.visitVerified
                        ? 'Buka Ulang Halaman Produk'
                        : activeGift.linkClicked
                          ? 'Buka Lagi Halaman Shopee'
                          : isExactDirectShopeeProductPage(activeGift.product.customUrl)
                            ? 'Buka Produk (+150 Poin & +20 Koin)'
                            : 'Cek Produk (+150 Poin & +20 Koin)'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  {activeGift.visitVerified && !activeGift.checkoutBonusClaimed && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playVipUnlock();
                        awardScoreAndBonuses(VIP_BUYER_REWARD.scoreBoost);
                        onClaimVipBuyerReward({ inActiveRun: true });
                        setBombsLeft((b) => Math.min(9, b + VIP_BUYER_REWARD.bombsBoost));
                        setZapsLeft((z) => Math.min(9, z + VIP_BUYER_REWARD.zapsBoost));
                        setActiveGift((prev) =>
                          prev ? { ...prev, checkoutBonusClaimed: true } : null
                        );
                        setHelperNotice(
                          'VIP Pembeli Aktif! +500 Poin, +35 Koin, +1 Bom & Kilat + Bingkai Emas!'
                        );
                      }}
                      className="arcade-btn arcade-btn-amber w-full min-h-[42px] px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer leading-tight"
                    >
                      Sudah Checkout / Beli? Klaim VIP Pembeli (+500 Poin &amp; Bingkai Emas)
                    </button>
                  )}
                </div>

                {activeGift.visitVerified ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      visitStartedAtRef.current = null;
                      leftTabRef.current = false;
                      setActiveGift(null);
                    }}
                    className="arcade-btn arcade-btn-emerald mt-3 min-h-[44px] w-full px-5 py-2 rounded-2xl font-display text-sm font-extrabold cursor-pointer"
                  >
                    Lanjut Main Sekarang!
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      visitStartedAtRef.current = null;
                      leftTabRef.current = false;
                      setActiveGift(null);
                    }}
                    className="arcade-btn arcade-btn-stone mt-3 min-h-[42px] w-full px-4 py-2 rounded-2xl font-display text-xs font-extrabold cursor-pointer"
                  >
                    {activeGift.linkClicked ? 'Tutup & Lanjut Main' : 'Lewati Bonus Produk'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. BOTTOM THUMB-ZONE DOCK (No scroll, constant layout footprint) */}
      <footer className="shrink-0">
        {gameState === 'PLAYING' ? (
          <div
            className={`grid gap-1.5 ${
              availableGiftsCount > 0 ? 'grid-cols-4' : 'grid-cols-3'
            }`}
          >
            <button
              type="button"
              disabled={bombsLeft <= 0}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playButton();
                setBombMode((prev) => !prev);
              }}
              className={`arcade-btn min-h-[48px] px-2 py-1.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-between gap-1 cursor-pointer whitespace-nowrap ${
                bombMode
                  ? 'arcade-btn-amber'
                  : bombsLeft > 0
                    ? 'arcade-btn-orange'
                    : 'bg-stone-200 border-stone-300 text-stone-400 cursor-not-allowed'
              }`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <Bomb className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{bombMode ? 'Titik' : 'Bom'}</span>
              </span>
              <span className="tabular-nums shrink-0">{bombsLeft}x</span>
            </button>

            <button
              type="button"
              disabled={zapsLeft <= 0}
              onClick={handleQuickMerge}
              className={`arcade-btn min-h-[48px] px-2 py-1.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-between gap-1 cursor-pointer whitespace-nowrap ${
                zapsLeft > 0
                  ? 'arcade-btn-sky'
                  : 'bg-stone-200 border-stone-300 text-stone-400 cursor-not-allowed'
              }`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Kilat</span>
              </span>
              <span className="tabular-nums shrink-0">{zapsLeft}x</span>
            </button>

            <button
              type="button"
              disabled={shakesLeft <= 0}
              onClick={handleShakeJar}
              className={`arcade-btn min-h-[48px] px-2 py-1.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-between gap-1 cursor-pointer whitespace-nowrap ${
                shakesLeft > 0
                  ? 'arcade-btn-emerald'
                  : 'bg-stone-200 border-stone-300 text-stone-400 cursor-not-allowed'
              }`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Guncang</span>
              </span>
              <span className="tabular-nums shrink-0">{shakesLeft}x</span>
            </button>

            {availableGiftsCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  const orb = worldRef.current.popFirstGiftOrb();
                  setAvailableGiftsCount(worldRef.current.giftOrbs.length);
                  if (orb) openGiftModal(orb.tierLevel);
                }}
                className="arcade-btn arcade-btn-amber animate-chest-wiggle min-h-[48px] px-2 py-1.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-between gap-1 cursor-pointer whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1 truncate">
                  <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Peti</span>
                </span>
                <span className="tabular-nums shrink-0">{availableGiftsCount}x</span>
              </button>
            )}
          </div>
        ) : (
          /* Flash Deal Juara #1 Compact Banner on Lobby / Paused / Game Over */
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 border-b-4 border-orange-700 px-3 py-1.5 text-white flex items-center justify-between gap-2 shadow-sm min-h-[48px]">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-100">
                <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {activeChampion
                    ? `Flash Deal Juara #1 · ${activeChampion.playerName}`
                    : 'Slot Flash Deal #1 Terbuka'}
                </span>
              </div>
              <p className="text-[11px] font-bold truncate">
                {activeChampion
                  ? champPromoProd?.title || activeChampion.adTitle || 'Promo Pilihan Juara #1'
                  : 'Rebut Peringkat #1 & Pasang Link Promomu!'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/20 text-[10px] font-bold tabular-nums">
                <Clock className="w-2.5 h-2.5" aria-hidden="true" />
                <span>{flashCountdown}</span>
              </span>
              <button
                type="button"
                onClick={onOpenShowcase}
                className="arcade-btn arcade-btn-sky px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
              >
                Etalase
              </button>
              {activeChampion ? (
                <a
                  href={flashDealUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="arcade-btn arcade-btn-stone px-2.5 py-1 rounded-xl text-orange-600 text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Cek</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenRecords}
                  className="arcade-btn arcade-btn-stone px-2.5 py-1 rounded-xl text-orange-600 text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Top 10
                </button>
              )}
            </div>
          </div>
        )}
      </footer>

      <LuckySpinModal
        open={showSpinModal}
        onClose={() => {
          setShowSpinModal(false);
          if (pendingWheelGift) {
            setPendingWheelGift(false);
            openGiftModal(undefined, 'category_wheel');
          }
        }}
        onClaimPrize={(prize) => {
          setSpinUsedThisRun(true);
          if (prize.opensPromo) {
            setPendingWheelGift(true);
          }
          const nextScore = scoreRef.current + prize.score;
          if (prize.score > 0) {
            scoreRef.current = nextScore;
            setScore(nextScore);
            if (onlineSyncState === 'saved') {
              setOnlineSyncState('idle');
            }
          }
          onSpinPrize(prize, nextScore);
        }}
      />
    </section>
  );
}
