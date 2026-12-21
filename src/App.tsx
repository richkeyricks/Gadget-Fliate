import { User, onAuthStateChanged } from 'firebase/auth';
import { ShoppingBag, Trophy } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CityAdventure3D } from './components/CityAdventure3D';
import { CoinShopModal } from './components/CoinShopModal';
import { GameArena } from './components/GameArena';
import { GameHubModal } from './components/GameHubModal';
import { GrandBonusHangarModal } from './components/GrandBonusHangarModal';
import { MilestonesModal } from './components/MilestonesModal';
import { MissionsHubModal } from './components/MissionsHubModal';
import { OfflineIndicator, PlayStoreInfoModal } from './components/PWAControls';
import { RecordsBoard } from './components/RecordsBoard';
import { ShowcaseModal } from './components/ShowcaseModal';
import { SplashLoading } from './components/SplashLoading';
import { StickerAlbum } from './components/StickerAlbum';
import {
  auth,
  submitOnlineScore,
  subscribeHallOfFame,
  subscribeMonthlyTop10,
  subscribeWeeklyRookieTop5,
} from './firebase';
import { soundEngine } from './game/audio';
import { getShowcaseBadgeLabel } from './game/fruits';
import { GoldenHourStatus, getGoldenHourStatus } from './game/goldenHour';
import { clampGameLevel } from './game/levels';
import {
  ScoreMilestoneTier,
  getMilestoneProgress,
} from './game/milestones';
import {
  JAR_SKINS,
  LuckySpinSlice,
  MAX_DAILY_SUPPORT_TICKETS,
  POWERUP_SHOP_COSTS,
  SPOTLIGHT_DURATION_MS,
  VIP_BUYER_REWARD,
  getCheckInStatus,
  getDailyChallengeForDate,
} from './game/retention';
import {
  applyShareBonusToSave,
  loadSaveData,
  persistSaveData,
  recordFinishedRun,
} from './game/storage';
import { GRAND_BONUS_CONSTANTS } from './game/adventureHeroes';
import {
  Adventure3DSummary,
  BadgeId,
  GameState,
  HallOfFameEntry,
  JarSkinId,
  MusicTrackId,
  OnlineLeaderboardEntry,
  PlayerSaveData,
  PreferredCategory,
} from './game/types';
import {
  getPreviousWibMonthKey,
  getWibDateKey,
  getWibMonthKey,
  getWibWeekKey,
  getYesterdayWibDateKey,
} from './game/week';

type ActiveModal =
  | 'none'
  | 'missions'
  | 'shop'
  | 'album'
  | 'records'
  | 'showcase'
  | 'milestones'
  | 'hangar'
  | 'playstore';

export default function App() {
  const [saveData, setSaveData] = useState<PlayerSaveData>(() => loadSaveData());
  const saveDataRef = useRef<PlayerSaveData>(saveData);
  saveDataRef.current = saveData;
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [showIntro, setShowIntro] = useState(true);
  const handleCloseIntro = useCallback(() => setShowIntro(false), []);
  const [mode3DActive, setMode3DActive] = useState(false);
  const [pendingShopeeCrateTrigger, setPendingShopeeCrateTrigger] = useState(0);

  const [runMetrics, setRunMetrics] = useState<{
    merges: number;
    combo: number;
    score: number;
    trackId: MusicTrackId;
  }>({
    merges: 0,
    combo: 0,
    score: 0,
    trackId: saveData.preferredStartTrack,
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const currentMonthKey = getWibMonthKey();
  const previousMonthKey = getPreviousWibMonthKey();
  const currentWeekKey = getWibWeekKey();
  const todayKey = getWibDateKey();
  const yesterdayKey = getYesterdayWibDateKey();
  const checkInStatus = getCheckInStatus(
    saveData.lastCheckInDate,
    saveData.checkInStreak,
    todayKey,
    yesterdayKey
  );
  const dailyChallenge = getDailyChallengeForDate(todayKey);

  const [goldenHour, setGoldenHour] = useState<GoldenHourStatus>(() => getGoldenHourStatus());
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getGoldenHourStatus();
      setGoldenHour((prev) =>
        prev.active === next.active &&
        prev.label === next.label &&
        prev.countdownText === next.countdownText
          ? prev
          : next
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const [top10Entries, setTop10Entries] = useState<OnlineLeaderboardEntry[]>([]);
  const [lastMonthEntries, setLastMonthEntries] = useState<OnlineLeaderboardEntry[]>([]);
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  const [weeklyRookieEntries, setWeeklyRookieEntries] = useState<OnlineLeaderboardEntry[]>([]);
  const [rookieLoading, setRookieLoading] = useState(true);
  const [rookieError, setRookieError] = useState<string | null>(null);

  const [hallOfFameEntries, setHallOfFameEntries] = useState<HallOfFameEntry[]>([]);
  const [hallLoading, setHallLoading] = useState(true);
  const [hallError, setHallError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Apply welcome starter bonus once if opened via friend's ?ref=CODE link
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refCode = (params.get('ref') || '').trim().toUpperCase();
    if (!refCode) return;

    setSaveData((prev) => {
      if (prev.redeemedReferral || refCode === prev.referralCode) return prev;
      const next: PlayerSaveData = {
        ...prev,
        redeemedReferral: true,
        pendingBonusBombs: Math.min(9, prev.pendingBonusBombs + 2),
        pendingBonusShakes: Math.min(9, prev.pendingBonusShakes + 1),
        pendingBonusScore: Math.min(2000, prev.pendingBonusScore + 150),
        coins: prev.coins + 20,
      };
      persistSaveData(next);
      return next;
    });

    params.delete('ref');
    const cleanSearch = params.toString();
    const cleanUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}`;
    window.history.replaceState({}, '', cleanUrl);
  }, []);

  useEffect(() => {
    setBoardLoading(true);
    const unsubCurrent = subscribeMonthlyTop10(
      currentMonthKey,
      (entries) => {
        setTop10Entries(entries);
        setBoardLoading(false);
        setBoardError(null);
      },
      (err) => {
        setBoardLoading(false);
        setBoardError('Gagal memuat papan skor bulanan. Periksa koneksi internet Anda.');
        console.error(err);
      }
    );

    const unsubPrev = subscribeMonthlyTop10(
      previousMonthKey,
      (entries) => {
        setLastMonthEntries(entries);
      },
      () => {
        // Archive read errors are non-blocking
      }
    );

    const unsubHof = subscribeHallOfFame(
      (entries) => {
        setHallOfFameEntries(entries);
        setHallLoading(false);
        setHallError(null);
      },
      (err) => {
        setHallLoading(false);
        setHallError('Gagal memuat Hall of Fame 1 Juta.');
        console.error(err);
      }
    );

    setRookieLoading(true);
    const unsubRookie = subscribeWeeklyRookieTop5(
      currentWeekKey,
      (entries) => {
        setWeeklyRookieEntries(entries);
        setRookieLoading(false);
        setRookieError(null);
      },
      (err) => {
        setRookieLoading(false);
        setRookieError('Gagal memuat Liga Pemula mingguan.');
        console.error(err);
      }
    );

    return () => {
      unsubCurrent();
      unsubPrev();
      unsubHof();
      unsubRookie();
    };
  }, [currentMonthKey, previousMonthKey, currentWeekKey]);

  useEffect(() => {
    soundEngine.setEnabled(saveData.soundEnabled);
  }, [saveData.soundEnabled]);

  useEffect(() => {
    soundEngine.setMusicEnabled(saveData.musicEnabled);
  }, [saveData.musicEnabled]);

  useEffect(() => {
    if (showIntro || mode3DActive || activeModal !== 'none') {
      soundEngine.setMusicContext('off');
    } else if (gameState === 'PLAYING') {
      soundEngine.setMusicContext('playing');
    } else if (gameState === 'TITLE_MENU') {
      soundEngine.setMusicContext('lobby');
    } else {
      soundEngine.setMusicContext('off');
    }
  }, [showIntro, mode3DActive, gameState, activeModal]);

  const handleToggleSound = () => {
    soundEngine.unlock();
    setSaveData((prev) => {
      const nextSound = !prev.soundEnabled;
      soundEngine.setEnabled(nextSound);
      if (nextSound) {
        soundEngine.playButton();
      }
      const next = { ...prev, soundEnabled: nextSound };
      persistSaveData(next);
      return next;
    });
  };

  const handleToggleMusic = () => {
    soundEngine.unlock();
    setSaveData((prev) => {
      const nextMusic = !prev.musicEnabled;
      soundEngine.setMusicEnabled(nextMusic);
      soundEngine.playButton();
      const next = { ...prev, musicEnabled: nextMusic };
      persistSaveData(next);
      return next;
    });
  };

  const handleSelectStartTrack = (trackId: MusicTrackId) => {
    soundEngine.unlock();
    soundEngine.previewTrack(trackId);
    setRunMetrics((m) => ({ ...m, trackId }));
    setSaveData((prev) => {
      const next = { ...prev, preferredStartTrack: trackId };
      persistSaveData(next);
      return next;
    });
  };

  const handleToggleAutoLevelMusic = () => {
    soundEngine.unlock();
    soundEngine.playButton();
    setSaveData((prev) => {
      const next = { ...prev, autoLevelMusic: !prev.autoLevelMusic };
      persistSaveData(next);
      return next;
    });
  };

  const handleSelectPreferredCategory = (category: PreferredCategory) => {
    soundEngine.unlock();
    soundEngine.playButton();
    setSaveData((prev) => {
      const next = { ...prev, preferredCategory: category };
      persistSaveData(next);
      return next;
    });
  };

  const handleClaimCheckIn = useCallback(() => {
    const tKey = getWibDateKey();
    const yKey = getYesterdayWibDateKey();
    setSaveData((prev) => {
      const status = getCheckInStatus(
        prev.lastCheckInDate,
        prev.checkInStreak,
        tKey,
        yKey
      );
      if (!status.canClaimToday) return prev;
      const r = status.todayReward;
      const next: PlayerSaveData = {
        ...prev,
        checkInStreak: status.nextDayIndex,
        lastCheckInDate: tKey,
        pendingBonusBombs: Math.min(9, prev.pendingBonusBombs + r.bombs),
        pendingBonusZaps: Math.min(9, prev.pendingBonusZaps + r.zaps),
        pendingBonusScore: Math.min(2000, prev.pendingBonusScore + r.score),
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleConsumeStarterBonuses = useCallback(() => {
    setSaveData((prev) => {
      if (
        prev.pendingBonusBombs === 0 &&
        prev.pendingBonusZaps === 0 &&
        prev.pendingBonusScore === 0 &&
        prev.pendingBonusShakes === 0
      ) {
        return prev;
      }
      const next: PlayerSaveData = {
        ...prev,
        pendingBonusBombs: 0,
        pendingBonusZaps: 0,
        pendingBonusScore: 0,
        pendingBonusShakes: 0,
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleEarnCoins = useCallback((amount: number) => {
    if (amount <= 0) return;
    setSaveData((prev) => {
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins + Math.floor(amount),
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleSpendCoins = useCallback((amount: number): boolean => {
    if (amount <= 0) return true;
    if (saveDataRef.current.coins < amount) return false;
    setSaveData((prev) => {
      if (prev.coins < amount) return prev;
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins - Math.floor(amount),
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleClaimVipBuyerReward = useCallback((options?: { inActiveRun?: boolean }) => {
    const applyStarterScore = !options?.inActiveRun;
    setSaveData((prev) => {
      const nextSkins = prev.unlockedSkins.includes('vip_gold')
        ? prev.unlockedSkins
        : [...prev.unlockedSkins, 'vip_gold' as JarSkinId];
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins + VIP_BUYER_REWARD.coinsBoost,
        pendingBonusBombs: applyStarterScore
          ? Math.min(9, prev.pendingBonusBombs + VIP_BUYER_REWARD.bombsBoost)
          : prev.pendingBonusBombs,
        pendingBonusZaps: applyStarterScore
          ? Math.min(9, prev.pendingBonusZaps + VIP_BUYER_REWARD.zapsBoost)
          : prev.pendingBonusZaps,
        pendingBonusScore: applyStarterScore
          ? Math.min(2000, prev.pendingBonusScore + VIP_BUYER_REWARD.scoreBoost)
          : prev.pendingBonusScore,
        unlockedSkins: nextSkins,
        selectedSkin: 'vip_gold',
        vipBuyerExpiresAt: Math.max(prev.vipBuyerExpiresAt, Date.now()) + VIP_BUYER_REWARD.durationMs,
        vipBuyerClaimCount: prev.vipBuyerClaimCount + 1,
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleCompleteDailyChallenge = useCallback(
    (rewardCoins: number, rewardShakes: number) => {
      const dKey = getWibDateKey();
      setSaveData((prev) => {
        if (prev.dailyChallengeDate === dKey && prev.dailyChallengeDone) return prev;
        const next: PlayerSaveData = {
          ...prev,
          dailyChallengeDate: dKey,
          dailyChallengeDone: true,
          coins: prev.coins + rewardCoins,
          pendingBonusShakes: Math.min(9, prev.pendingBonusShakes + rewardShakes),
        };
        persistSaveData(next);
        return next;
      });
    },
    []
  );

  const handleBuyPowerup = useCallback((kind: 'bomb' | 'zap' | 'shake'): boolean => {
    const cost = POWERUP_SHOP_COSTS[kind];
    if (saveDataRef.current.coins < cost) return false;
    setSaveData((prev) => {
      if (prev.coins < cost) return prev;
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins - cost,
        pendingBonusBombs:
          kind === 'bomb'
            ? Math.min(9, prev.pendingBonusBombs + 1)
            : prev.pendingBonusBombs,
        pendingBonusZaps:
          kind === 'zap'
            ? Math.min(9, prev.pendingBonusZaps + 1)
            : prev.pendingBonusZaps,
        pendingBonusShakes:
          kind === 'shake'
            ? Math.min(9, prev.pendingBonusShakes + 1)
            : prev.pendingBonusShakes,
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleBuy3DTicket = useCallback((): boolean => {
    const cost = POWERUP_SHOP_COSTS.ticket3d;
    if (saveDataRef.current.coins < cost) return false;
    setSaveData((prev) => {
      if (prev.coins < cost) return prev;
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins - cost,
        grandBonusTickets: Math.min(
          GRAND_BONUS_CONSTANTS.MAX_TICKETS,
          prev.grandBonusTickets + 1
        ),
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleBuySpotlight = useCallback((): boolean => {
    const cost = POWERUP_SHOP_COSTS.spotlight;
    if (saveDataRef.current.coins < cost) return false;
    setSaveData((prev) => {
      if (prev.coins < cost) return prev;
      const base = Math.max(prev.spotlightExpiresAt, Date.now());
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins - cost,
        spotlightExpiresAt: base + SPOTLIGHT_DURATION_MS,
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleAwardSupportTicket = useCallback((): boolean => {
    const dKey = getWibDateKey();
    const curr = saveDataRef.current;
    const currentCount =
      curr.dailySupportTicketDate === dKey ? curr.dailySupportTicketCount : 0;
    if (currentCount >= MAX_DAILY_SUPPORT_TICKETS) return false;
    setSaveData((prev) => {
      const pCount =
        prev.dailySupportTicketDate === dKey ? prev.dailySupportTicketCount : 0;
      if (pCount >= MAX_DAILY_SUPPORT_TICKETS) return prev;
      const next: PlayerSaveData = {
        ...prev,
        dailySupportTicketDate: dKey,
        dailySupportTicketCount: pCount + 1,
        supportBonusCount: prev.supportBonusCount + 1,
        grandBonusTickets: Math.min(
          GRAND_BONUS_CONSTANTS.MAX_TICKETS,
          prev.grandBonusTickets + 1
        ),
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleSelectOrBuySkin = useCallback((skinId: JarSkinId): boolean => {
    const skin = JAR_SKINS.find((s) => s.id === skinId);
    if (!skin) return false;
    const curr = saveDataRef.current;
    const alreadyOwned = curr.unlockedSkins.includes(skinId);
    if (!alreadyOwned && curr.coins < skin.cost) return false;
    setSaveData((prev) => {
      const owned = prev.unlockedSkins.includes(skinId);
      if (owned) {
        const next: PlayerSaveData = { ...prev, selectedSkin: skinId };
        persistSaveData(next);
        return next;
      }
      if (prev.coins < skin.cost) return prev;
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins - skin.cost,
        unlockedSkins: [...prev.unlockedSkins, skinId],
        selectedSkin: skinId,
      };
      persistSaveData(next);
      return next;
    });
    return true;
  }, []);

  const handleSpinPrize = useCallback((prize: LuckySpinSlice, updatedRunScore: number) => {
    setSaveData((prev) => {
      let next = prev;
      if (prize.score > 0) {
        next = applyShareBonusToSave(next, updatedRunScore, prize.score);
      }
      if (prize.bombs > 0 || prize.zaps > 0) {
        next = {
          ...next,
          pendingBonusBombs: Math.min(9, next.pendingBonusBombs + prize.bombs),
          pendingBonusZaps: Math.min(9, next.pendingBonusZaps + prize.zaps),
        };
        persistSaveData(next);
      }
      return next;
    });
  }, []);

  const handleClaimMilestoneTier = useCallback((spec: ScoreMilestoneTier) => {
    setSaveData((prev) => {
      if (
        prev.lifetimePoints < spec.targetPoints ||
        prev.claimedMilestoneTiers.includes(spec.tier)
      ) {
        return prev;
      }
      const nextBadges = [...prev.unlockedBadges];
      if (spec.tier >= 5 && !nextBadges.includes('score_500k')) {
        nextBadges.push('score_500k');
      }
      if (spec.tier >= 10 && !nextBadges.includes('score_1m')) {
        nextBadges.push('score_1m');
      }
      const next: PlayerSaveData = {
        ...prev,
        coins: prev.coins + spec.rewardCoins,
        pendingBonusBombs: Math.min(9, prev.pendingBonusBombs + spec.rewardBombs),
        pendingBonusZaps: Math.min(9, prev.pendingBonusZaps + spec.rewardZaps),
        pendingBonusShakes: Math.min(9, prev.pendingBonusShakes + spec.rewardShakes),
        unlockedBadges: nextBadges,
        claimedMilestoneTiers: [...prev.claimedMilestoneTiers, spec.tier].sort((a, b) => a - b),
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleProgressUpdate = useCallback(
    (payload: {
      newTierDiscovered?: number;
      mergesIncrement?: number;
      giftsOpenedIncrement?: number;
      giftsClickedIncrement?: number;
      markDailyMissionClaimed?: boolean;
      unlockedBadges?: BadgeId[];
      nextGameLevel?: number;
      nextLevelXp?: number;
    }) => {
      const dKey = getWibDateKey();
      setSaveData((prev) => {
        let changed = false;
        let nextTiers = prev.unlockedTiers;
        let nextBadges = prev.unlockedBadges;
        let nextMerges = prev.totalMerges;
        let nextGiftsOpened = prev.totalGiftsOpened;
        let nextGiftsClicked = prev.totalGiftsClicked;
        let nextGameLevel = prev.gameLevel;
        let nextLevelXp = prev.levelXp;
        let nextHighestLevel = prev.highestLevel;

        let nextMissionDate = prev.dailyMissionDate;
        let nextDailyClicks = prev.dailyMissionDate === dKey ? prev.dailyGiftClicks : 0;
        let nextDailyClaimed =
          prev.dailyMissionDate === dKey ? prev.dailyMissionClaimed : false;

        if (prev.dailyMissionDate !== dKey) {
          nextMissionDate = dKey;
          changed = true;
        }

        if (
          payload.newTierDiscovered &&
          !prev.unlockedTiers.includes(payload.newTierDiscovered)
        ) {
          nextTiers = [...prev.unlockedTiers, payload.newTierDiscovered].sort(
            (a, b) => a - b
          );
          changed = true;
        }

        if (payload.unlockedBadges && payload.unlockedBadges.length > 0) {
          const missing = payload.unlockedBadges.filter(
            (b) => !nextBadges.includes(b)
          );
          if (missing.length > 0) {
            nextBadges = [...nextBadges, ...missing];
            changed = true;
          }
        }

        if (payload.mergesIncrement && payload.mergesIncrement > 0) {
          nextMerges = prev.totalMerges + payload.mergesIncrement;
          changed = true;
        }

        if (payload.giftsOpenedIncrement && payload.giftsOpenedIncrement > 0) {
          nextGiftsOpened = prev.totalGiftsOpened + payload.giftsOpenedIncrement;
          changed = true;
        }

        if (payload.giftsClickedIncrement && payload.giftsClickedIncrement > 0) {
          nextGiftsClicked = prev.totalGiftsClicked + payload.giftsClickedIncrement;
          nextDailyClicks += payload.giftsClickedIncrement;
          changed = true;
        }

        if (payload.markDailyMissionClaimed && !nextDailyClaimed) {
          nextDailyClaimed = true;
          changed = true;
        }

        if (typeof payload.nextGameLevel === 'number') {
          const clampedLv = clampGameLevel(payload.nextGameLevel);
          if (clampedLv !== nextGameLevel) {
            nextGameLevel = clampedLv;
            changed = true;
          }
          if (clampedLv > nextHighestLevel) {
            nextHighestLevel = clampedLv;
            changed = true;
          }
        }

        if (typeof payload.nextLevelXp === 'number' && payload.nextLevelXp >= 0) {
          const flooredXp = Math.floor(payload.nextLevelXp);
          if (flooredXp !== nextLevelXp) {
            nextLevelXp = flooredXp;
            changed = true;
          }
        }

        if (!changed) return prev;
        const next: PlayerSaveData = {
          ...prev,
          unlockedTiers: nextTiers,
          unlockedBadges: nextBadges,
          totalMerges: nextMerges,
          totalGiftsOpened: nextGiftsOpened,
          totalGiftsClicked: nextGiftsClicked,
          dailyMissionDate: nextMissionDate,
          dailyGiftClicks: nextDailyClicks,
          dailyMissionClaimed: nextDailyClaimed,
          gameLevel: nextGameLevel,
          levelXp: nextLevelXp,
          highestLevel: nextHighestLevel,
        };
        persistSaveData(next);
        return next;
      });
    },
    []
  );

  const handleFinishRun = useCallback(
    (finalScore: number, maxTier: number, merges: number) => {
      setSaveData((prev) => {
        const updated = recordFinishedRun(prev, finalScore, maxTier, merges);
        const nextBadges = [...updated.unlockedBadges];
        let badgeChanged = false;
        if (updated.lifetimePoints >= 500_000 && !nextBadges.includes('score_500k')) {
          nextBadges.push('score_500k');
          badgeChanged = true;
        }
        if (updated.lifetimePoints >= 1_000_000 && !nextBadges.includes('score_1m')) {
          nextBadges.push('score_1m');
          badgeChanged = true;
        }
        if (!badgeChanged) return updated;
        const withBadges: PlayerSaveData = { ...updated, unlockedBadges: nextBadges };
        persistSaveData(withBadges);
        return withBadges;
      });
      setGameState('GAME_OVER');
    },
    []
  );

  const handleShareBonus = useCallback((updatedScore: number) => {
    setSaveData((prev) => applyShareBonusToSave(prev, updatedScore, 10));
  }, []);

  const handleAddGrandBonusEnergy = useCallback((amount: number): boolean => {
    if (amount <= 0) return false;
    const curr = saveDataRef.current;
    const willEarnTicket =
      Math.floor((curr.grandBonusEnergy + Math.floor(amount)) / GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET) > 0;
    setSaveData((prev) => {
      const totalEnergy = prev.grandBonusEnergy + Math.floor(amount);
      const ticketsGained = Math.floor(totalEnergy / GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET);
      const remainder = totalEnergy % GRAND_BONUS_CONSTANTS.ENERGY_PER_TICKET;
      const next: PlayerSaveData = {
        ...prev,
        grandBonusEnergy: remainder,
        grandBonusTickets: Math.min(
          GRAND_BONUS_CONSTANTS.MAX_TICKETS,
          prev.grandBonusTickets + ticketsGained
        ),
      };
      persistSaveData(next);
      return next;
    });
    return willEarnTicket;
  }, []);

  const handleAwardGrandBonusTicket = useCallback((count = 1) => {
    if (count <= 0) return;
    setSaveData((prev) => {
      const next: PlayerSaveData = {
        ...prev,
        grandBonusTickets: Math.min(
          GRAND_BONUS_CONSTANTS.MAX_TICKETS,
          prev.grandBonusTickets + Math.floor(count)
        ),
      };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleSelectHeroTier = useCallback((tier: number) => {
    setSaveData((prev) => {
      const clamped = Math.max(1, Math.min(11, Math.floor(tier)));
      const next: PlayerSaveData = { ...prev, selectedHeroTier: clamped };
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleLaunchAdventure = useCallback((heroTier: number) => {
    if (saveDataRef.current.grandBonusTickets <= 0) return;
    const clampedTier = Math.max(1, Math.min(11, Math.floor(heroTier)));
    setSaveData((prev) => {
      if (prev.grandBonusTickets <= 0) return prev;
      const next: PlayerSaveData = {
        ...prev,
        grandBonusTickets: Math.max(0, prev.grandBonusTickets - 1),
        selectedHeroTier: clampedTier,
      };
      persistSaveData(next);
      return next;
    });
    setActiveModal('none');
    setGameState((curr) => (curr === 'PLAYING' ? 'PAUSED' : curr));
    setMode3DActive(true);
  }, []);

  const handleFinishAdventure = useCallback(
    (summary: Adventure3DSummary, openShopeeAfter?: boolean) => {
      setSaveData((prev) => {
        const nextLifetime = prev.lifetimePoints + Math.max(0, Math.floor(summary.pointsEarned));
        const nextBadges = [...prev.unlockedBadges];
        if (nextLifetime >= 500_000 && !nextBadges.includes('score_500k')) {
          nextBadges.push('score_500k');
        }
        if (nextLifetime >= 1_000_000 && !nextBadges.includes('score_1m')) {
          nextBadges.push('score_1m');
        }
        const next: PlayerSaveData = {
          ...prev,
          lifetimePoints: nextLifetime,
          unlockedBadges: nextBadges,
          coins: prev.coins + Math.max(0, Math.floor(summary.coinsEarned)),
          pendingBonusBombs: Math.min(9, prev.pendingBonusBombs + summary.bombsEarned),
          pendingBonusZaps: Math.min(9, prev.pendingBonusZaps + summary.zapsEarned),
          pendingBonusShakes: Math.min(9, prev.pendingBonusShakes + summary.shakesEarned),
          bestAdventureScore: Math.max(prev.bestAdventureScore, summary.pointsEarned),
          adventureBossDefeated: prev.adventureBossDefeated + (summary.bossDefeated ? 1 : 0),
        };
        persistSaveData(next);
        return next;
      });
      setMode3DActive(false);
      if (openShopeeAfter) {
        setPendingShopeeCrateTrigger((n) => n + 1);
      }
    },
    []
  );

  const isVipBuyerActive = saveData.vipBuyerExpiresAt > Date.now();
  const isSpotlightActive = saveData.spotlightExpiresAt > Date.now();
  const showcaseBadgeLabel = getShowcaseBadgeLabel(saveData.unlockedBadges, isVipBuyerActive);
  const milestoneSummary = getMilestoneProgress(
    saveData.lifetimePoints,
    saveData.claimedMilestoneTiers
  );
  const dailySupportTicketCount =
    saveData.dailySupportTicketDate === todayKey ? saveData.dailySupportTicketCount : 0;

  const handleSubmitRunOnline = useCallback(
    async (score: number, maxTier: number, merges: number) => {
      if (!currentUser) return;
      await submitOnlineScore(
        currentUser,
        currentUser.displayName || 'Pemain Ceria',
        score,
        maxTier,
        merges,
        showcaseBadgeLabel,
        isSpotlightActive
      );
    },
    [currentUser, showcaseBadgeLabel, isSpotlightActive]
  );

  const dailyChallengeDone =
    saveData.dailyChallengeDate === todayKey ? saveData.dailyChallengeDone : false;

  if (mode3DActive) {
    return (
      <div className="h-[100dvh] w-full overflow-hidden bg-sky-300 relative">
        <CityAdventure3D
          heroTier={saveData.selectedHeroTier}
          soundEnabled={saveData.soundEnabled}
          top10Entries={top10Entries}
          weeklyRookieEntries={weeklyRookieEntries}
          goldenHourActive={goldenHour.active}
          onToggleSound={handleToggleSound}
          onFinishAdventure={handleFinishAdventure}
          onCancelExit={() => setMode3DActive(false)}
        />
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 sm:p-3 flex justify-center items-center text-stone-900">
      {showIntro && <SplashLoading onComplete={handleCloseIntro} />}

      {/* Unified Zero-Scroll Arcade Stage */}
      <div className="w-full h-[100dvh] sm:max-w-[450px] sm:h-[calc(100dvh-1.5rem)] sm:max-h-[880px] bg-gradient-to-b from-sky-100 via-[#FFFDF7] to-amber-50 sm:rounded-[34px] sm:border-[6px] sm:border-amber-400/90 sm:shadow-2xl flex flex-col overflow-hidden relative">
        <OfflineIndicator />

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <GameArena
            gameState={gameState}
            bestScore={saveData.bestScore}
            dailyGiftClicks={
              saveData.dailyMissionDate === todayKey ? saveData.dailyGiftClicks : 0
            }
            dailyMissionClaimed={
              saveData.dailyMissionDate === todayKey
                ? saveData.dailyMissionClaimed
                : false
            }
            unlockedTiers={saveData.unlockedTiers}
            isVisible={!showIntro}
            modalPaused={activeModal !== 'none'}
            soundEnabled={saveData.soundEnabled}
            musicEnabled={saveData.musicEnabled}
            preferredStartTrack={saveData.preferredStartTrack}
            autoLevelMusic={saveData.autoLevelMusic}
            preferredCategory={saveData.preferredCategory}
            savedGameLevel={saveData.gameLevel}
            savedLevelXp={saveData.levelXp}
            highestLevel={saveData.highestLevel}
            checkInStatus={checkInStatus}
            pendingBonusBombs={saveData.pendingBonusBombs}
            pendingBonusZaps={saveData.pendingBonusZaps}
            pendingBonusScore={saveData.pendingBonusScore}
            pendingBonusShakes={saveData.pendingBonusShakes}
            coins={saveData.coins}
            selectedSkin={saveData.selectedSkin}
            isVipBuyerActive={isVipBuyerActive}
            milestoneSummary={milestoneSummary}
            grandBonusTickets={saveData.grandBonusTickets}
            grandBonusEnergy={saveData.grandBonusEnergy}
            pendingShopeeCrateTrigger={pendingShopeeCrateTrigger}
            onClearShopeeCrateTrigger={() => setPendingShopeeCrateTrigger(0)}
            onAddGrandBonusEnergy={handleAddGrandBonusEnergy}
            onAwardGrandBonusTicket={handleAwardGrandBonusTicket}
            onOpenHangar={() => {
              soundEngine.playButton();
              setActiveModal('hangar');
            }}
            goldenHourActive={goldenHour.active}
            goldenHourText={goldenHour.countdownText}
            dailyChallenge={dailyChallenge}
            dailyChallengeDone={dailyChallengeDone}
            referralCode={saveData.referralCode}
            currentUser={currentUser}
            top10Entries={top10Entries}
            onToggleSound={handleToggleSound}
            onSelectStartTrack={handleSelectStartTrack}
            onSelectCategory={handleSelectPreferredCategory}
            onOpenMissions={() => {
              soundEngine.playButton();
              setActiveModal('missions');
            }}
            onOpenCoinShop={() => {
              soundEngine.playButton();
              setActiveModal('shop');
            }}
            onOpenPlayStoreInfo={() => {
              soundEngine.playButton();
              setActiveModal('playstore');
            }}
            onEarnCoins={handleEarnCoins}
            onSpendCoins={handleSpendCoins}
            onClaimVipBuyerReward={handleClaimVipBuyerReward}
            onCompleteDailyChallenge={handleCompleteDailyChallenge}
            onConsumeStarterBonuses={handleConsumeStarterBonuses}
            onSpinPrize={handleSpinPrize}
            onRunMetricsChange={setRunMetrics}
            onStartGame={() => setGameState('PLAYING')}
            onPauseToggle={() =>
              setGameState((curr) => (curr === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
            }
            onRestartGame={() => setGameState('PLAYING')}
            onFinishRun={handleFinishRun}
            onShareBonus={handleShareBonus}
            onProgressUpdate={handleProgressUpdate}
            onOpenAlbum={() => {
              soundEngine.playButton();
              setActiveModal('album');
            }}
            onOpenShowcase={() => {
              soundEngine.playButton();
              setActiveModal('showcase');
            }}
            onOpenRecords={() => {
              soundEngine.playButton();
              setActiveModal('records');
            }}
            onOpenMilestones={() => {
              soundEngine.playButton();
              setActiveModal('milestones');
            }}
            onSubmitRunOnline={handleSubmitRunOnline}
          />
        </div>
      </div>

      {/* Unified Arcade Game Popups */}
      <PlayStoreInfoModal
        open={activeModal === 'playstore'}
        onClose={() => setActiveModal('none')}
        onReplayIntro={() => {
          setActiveModal('none');
          setShowIntro(true);
        }}
      />

      <MissionsHubModal
        open={activeModal === 'missions'}
        onClose={() => setActiveModal('none')}
        checkInStatus={checkInStatus}
        onClaimCheckIn={handleClaimCheckIn}
        dailyChallenge={dailyChallenge}
        dailyChallengeDone={dailyChallengeDone}
        currentMerges={runMetrics.merges}
        currentCombo={runMetrics.combo}
        currentScore={runMetrics.score}
        dailyGiftClicks={
          saveData.dailyMissionDate === todayKey ? saveData.dailyGiftClicks : 0
        }
        dailyMissionClaimed={
          saveData.dailyMissionDate === todayKey ? saveData.dailyMissionClaimed : false
        }
        coins={saveData.coins}
        musicEnabled={saveData.musicEnabled}
        activeTrackId={runMetrics.trackId}
        autoLevelMusic={saveData.autoLevelMusic}
        onToggleMusic={handleToggleMusic}
        onToggleAutoLevelMusic={handleToggleAutoLevelMusic}
        onSelectTrack={handleSelectStartTrack}
        onOpenCoinShop={() => setActiveModal('shop')}
      />

      <CoinShopModal
        open={activeModal === 'shop'}
        coins={saveData.coins}
        grandBonusTickets={saveData.grandBonusTickets}
        spotlightExpiresAt={saveData.spotlightExpiresAt}
        unlockedSkins={saveData.unlockedSkins}
        selectedSkin={saveData.selectedSkin}
        referralCode={saveData.referralCode}
        onBuyPowerup={handleBuyPowerup}
        onBuy3DTicket={handleBuy3DTicket}
        onBuySpotlight={handleBuySpotlight}
        onSelectOrBuySkin={handleSelectOrBuySkin}
        onClose={() => setActiveModal('none')}
      />

      <GameHubModal
        open={activeModal === 'album'}
        onClose={() => setActiveModal('none')}
        title="Koleksi Gadget & Shopee"
        subtitle={`${saveData.unlockedTiers.length}/11 Gadget · ${saveData.unlockedBadges.length} Lencana`}
        accent="purple"
        icon={<ShoppingBag className="w-5 h-5 text-white" aria-hidden="true" />}
      >
        <StickerAlbum
          inModal
          unlockedTiers={saveData.unlockedTiers}
          unlockedBadges={saveData.unlockedBadges}
          onBackToPlay={() => setActiveModal('none')}
        />
      </GameHubModal>

      <ShowcaseModal
        open={activeModal === 'showcase'}
        onClose={() => setActiveModal('none')}
        currentUser={currentUser}
        top10Entries={top10Entries}
        preferredCategory={saveData.preferredCategory}
        coins={saveData.coins}
        dailySupportTicketCount={dailySupportTicketCount}
        isVipBuyerActive={isVipBuyerActive}
        vipBuyerClaimCount={saveData.vipBuyerClaimCount}
        onEarnCoins={handleEarnCoins}
        onAwardSupportTicket={handleAwardSupportTicket}
        onClaimVipBuyer={() => handleClaimVipBuyerReward({ inActiveRun: false })}
        onOpenRecords={() => setActiveModal('records')}
      />

      <GameHubModal
        open={activeModal === 'records'}
        onClose={() => setActiveModal('none')}
        title="Papan Juara Top 10"
        subtitle="Top 10 bulanan & Liga Pemula Top 5 mingguan"
        accent="orange"
        icon={<Trophy className="w-5 h-5 text-white" aria-hidden="true" />}
      >
        <RecordsBoard
          inModal
          saveData={saveData}
          currentUser={currentUser}
          authReady={authReady}
          currentMonthKey={currentMonthKey}
          previousMonthKey={previousMonthKey}
          currentWeekKey={currentWeekKey}
          top10Entries={top10Entries}
          weeklyRookieEntries={weeklyRookieEntries}
          lastMonthEntries={lastMonthEntries}
          boardLoading={boardLoading}
          boardError={boardError}
          rookieLoading={rookieLoading}
          rookieError={rookieError}
          spotlightActive={isSpotlightActive}
          extraTop10Slots={milestoneSummary.extraTop10Slots}
          onBackToPlay={() => setActiveModal('none')}
          onOpenPlayStoreInfo={() => setActiveModal('playstore')}
        />
      </GameHubModal>

      <MilestonesModal
        open={activeModal === 'milestones'}
        onClose={() => setActiveModal('none')}
        lifetimePoints={saveData.lifetimePoints}
        claimedMilestoneTiers={saveData.claimedMilestoneTiers}
        maxTierUnlocked={
          saveData.unlockedTiers.length > 0 ? Math.max(...saveData.unlockedTiers) : 1
        }
        referralCode={saveData.referralCode}
        currentUser={currentUser}
        hallOfFameEntries={hallOfFameEntries}
        hallLoading={hallLoading}
        hallError={hallError}
        onClaimTier={handleClaimMilestoneTier}
      />

      <GrandBonusHangarModal
        open={activeModal === 'hangar'}
        onClose={() => setActiveModal('none')}
        grandBonusTickets={saveData.grandBonusTickets}
        grandBonusEnergy={saveData.grandBonusEnergy}
        unlockedTiers={saveData.unlockedTiers}
        selectedHeroTier={saveData.selectedHeroTier}
        bestAdventureScore={saveData.bestAdventureScore}
        adventureBossDefeated={saveData.adventureBossDefeated}
        goldenHour={goldenHour}
        onSelectHeroTier={handleSelectHeroTier}
        onLaunchAdventure={handleLaunchAdventure}
      />
    </div>
  );
}
