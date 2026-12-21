import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { HallOfFameEntry, OnlineLeaderboardEntry, ShopProductItem } from './game/types';
import { getWibDateKey, getWibMonthKey, getWibWeekKey } from './game/week';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User | null> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

const MONTHLY_BOARDS_COLLECTION = 'monthlyBoards';
const WEEKLY_ROOKIE_BOARDS_COLLECTION = 'weeklyRookieBoards';
const WEEKLY_BOARDS_COLLECTION = 'weeklyBoards';
const ENTRIES_SUBCOLLECTION = 'entries';
const LEGACY_LEADERBOARD_COLLECTION = 'leaderboardEntries';
const HALL_OF_FAME_COLLECTION = 'hallOfFame';
const SUPPORT_LOGS_COLLECTION = 'supportLogs';

export function sanitizeCustomAffiliateUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 300);
  if (trimmed.length >= 10 && trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
}

function sanitizeShopProducts(raw: unknown): ShopProductItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: ShopProductItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<ShopProductItem> & { keyword?: unknown };
    const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 60) : '';
    const promoLabel =
      typeof obj.promoLabel === 'string' ? obj.promoLabel.trim().slice(0, 36) : '';

    let customUrl =
      typeof obj.customUrl === 'string' ? sanitizeCustomAffiliateUrl(obj.customUrl) : '';
    if (!customUrl && typeof obj.keyword === 'string' && obj.keyword.trim().length > 0) {
      customUrl = `https://shopee.co.id/search?keyword=${encodeURIComponent(
        obj.keyword.trim().slice(0, 80)
      )}`.slice(0, 300);
    }

    const tierLevel =
      typeof obj.tierLevel === 'number'
        ? Math.max(1, Math.min(11, Math.floor(obj.tierLevel)))
        : 5;

    if (title.length > 0 && customUrl.length >= 10) {
      cleaned.push({ title, customUrl, tierLevel, promoLabel });
    }
    if (cleaned.length >= 10) break;
  }
  return cleaned;
}

function mapDocToEntry(id: string, data: Record<string, unknown>): OnlineLeaderboardEntry {
  return {
    userId: String(data.userId || id),
    playerName: String(data.playerName || 'Pemain'),
    bestScore: Number(data.bestScore || 0),
    maxTier: Number(data.maxTier || 1),
    merges: Number(data.merges || 0),
    adTitle: String(data.adTitle || ''),
    adDescription: String(data.adDescription || ''),
    adUrl: String(data.adUrl || ''),
    shopName: String(data.shopName || ''),
    affiliateId: String(data.affiliateId || ''),
    shopProducts: sanitizeShopProducts(data.shopProducts),
    badgeLabel: typeof data.badgeLabel === 'string' ? data.badgeLabel.slice(0, 28) : '',
    spotlightActive: Boolean(data.spotlightActive),
  };
}

export function subscribeMonthlyTop10(
  monthKey: string,
  onData: (entries: OnlineLeaderboardEntry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `${MONTHLY_BOARDS_COLLECTION}/${monthKey}/${ENTRIES_SUBCOLLECTION}`;
  const q = query(
    collection(db, MONTHLY_BOARDS_COLLECTION, monthKey, ENTRIES_SUBCOLLECTION),
    where('bestScore', '>=', 0),
    orderBy('bestScore', 'desc'),
    limit(10)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries = snapshot.docs.map((d) =>
        mapDocToEntry(d.id, d.data() as Record<string, unknown>)
      );
      onData(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchPreviousShopConfig(
  userId: string,
  previousMonthKey: string
): Promise<Partial<OnlineLeaderboardEntry> | null> {
  // 1. Check previous month archive
  try {
    const prevMonthSnap = await getDoc(
      doc(db, MONTHLY_BOARDS_COLLECTION, previousMonthKey, ENTRIES_SUBCOLLECTION, userId)
    );
    if (prevMonthSnap.exists()) {
      const entry = mapDocToEntry(
        prevMonthSnap.id,
        prevMonthSnap.data() as Record<string, unknown>
      );
      if (entry.shopProducts.length > 0 || entry.adTitle || entry.shopName) {
        return entry;
      }
    }
  } catch {
    // Continue fallback
  }

  // 2. Check previous weekly board
  try {
    const weekKey = getWibWeekKey();
    const weekSnap = await getDoc(
      doc(db, WEEKLY_BOARDS_COLLECTION, weekKey, ENTRIES_SUBCOLLECTION, userId)
    );
    if (weekSnap.exists()) {
      const entry = mapDocToEntry(
        weekSnap.id,
        weekSnap.data() as Record<string, unknown>
      );
      if (entry.shopProducts.length > 0 || entry.adTitle || entry.shopName) {
        return entry;
      }
    }
  } catch {
    // Continue fallback
  }

  // 3. Check legacy collection
  try {
    const legacySnap = await getDoc(doc(db, LEGACY_LEADERBOARD_COLLECTION, userId));
    if (legacySnap.exists()) {
      return mapDocToEntry(legacySnap.id, legacySnap.data() as Record<string, unknown>);
    }
  } catch {
    // Non-blocking fallback
  }
  return null;
}

export function sanitizePlayerName(raw: string, fallback = 'Pemain Hebat'): string {
  const cleaned = raw.trim().slice(0, 32);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 240);
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) return trimmed;
  return '';
}

export function sanitizeAffiliateId(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 20);
  return digits.length >= 4 ? digits : '';
}

export async function submitOnlineScore(
  user: User,
  playerName: string,
  score: number,
  maxTier: number,
  merges: number,
  badgeLabel = '',
  spotlightActive = false
): Promise<void> {
  const monthKey = getWibMonthKey();
  const safeName = sanitizePlayerName(playerName, user.displayName || 'Pemain Hebat');
  const safeScore = Math.max(0, Math.min(9999999, Math.floor(score)));
  const safeTier = Math.max(1, Math.min(11, Math.floor(maxTier)));
  const safeMerges = Math.max(0, Math.min(999999, Math.floor(merges)));
  const safeBadge = badgeLabel.trim().slice(0, 28);

  const monthRef = doc(db, MONTHLY_BOARDS_COLLECTION, monthKey);
  const docPath = `${MONTHLY_BOARDS_COLLECTION}/${monthKey}/${ENTRIES_SUBCOLLECTION}/${user.uid}`;
  const docRef = doc(db, MONTHLY_BOARDS_COLLECTION, monthKey, ENTRIES_SUBCOLLECTION, user.uid);

  let monthSnap;
  let existingSnap;
  try {
    [monthSnap, existingSnap] = await Promise.all([getDoc(monthRef), getDoc(docRef)]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      const batch = writeBatch(db);
      if (!monthSnap.exists()) {
        batch.set(monthRef, {
          monthKey,
          createdAt: serverTimestamp(),
        });
      }
      batch.set(docRef, {
        userId: user.uid,
        playerName: safeName,
        bestScore: safeScore,
        maxTier: safeTier,
        merges: safeMerges,
        adTitle: '',
        adDescription: '',
        adUrl: '',
        shopName: '',
        affiliateId: '',
        shopProducts: [],
        badgeLabel: safeBadge,
        spotlightActive: Boolean(spotlightActive),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  const prevData = existingSnap.data();
  const prevBest = Number(prevData.bestScore || 0);
  const nextBest = Math.max(prevBest, safeScore);
  const nextTier = safeScore >= prevBest ? safeTier : Number(prevData.maxTier || safeTier);
  const nextMerges = safeScore >= prevBest ? safeMerges : Number(prevData.merges || safeMerges);
  const nextBadge = safeBadge || String(prevData.badgeLabel || '').slice(0, 28);

  try {
    await updateDoc(docRef, {
      playerName: safeName,
      bestScore: nextBest,
      maxTier: nextTier,
      merges: nextMerges,
      badgeLabel: nextBadge,
      spotlightActive: Boolean(spotlightActive || prevData.spotlightActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function saveTop10AdAndShopSlot(
  user: User,
  payload: {
    playerName: string;
    adTitle: string;
    adDescription: string;
    adUrl: string;
    shopName: string;
    affiliateId: string;
    shopProducts: ShopProductItem[];
    badgeLabel?: string;
    spotlightActive?: boolean;
  }
): Promise<void> {
  const monthKey = getWibMonthKey();
  const safeName = sanitizePlayerName(payload.playerName, user.displayName || 'Pemain Hebat');
  const safeTitle = payload.adTitle.trim().slice(0, 60);
  const safeDesc = payload.adDescription.trim().slice(0, 120);
  const safeUrl = sanitizeHttpsUrl(payload.adUrl);
  const safeShopName = payload.shopName.trim().slice(0, 40);
  const safeAffiliateId = sanitizeAffiliateId(payload.affiliateId);
  const safeProducts = sanitizeShopProducts(payload.shopProducts);
  const safeBadge = (payload.badgeLabel || '').trim().slice(0, 28);
  const safeSpotlight = Boolean(payload.spotlightActive);

  const monthRef = doc(db, MONTHLY_BOARDS_COLLECTION, monthKey);
  const docPath = `${MONTHLY_BOARDS_COLLECTION}/${monthKey}/${ENTRIES_SUBCOLLECTION}/${user.uid}`;
  const docRef = doc(db, MONTHLY_BOARDS_COLLECTION, monthKey, ENTRIES_SUBCOLLECTION, user.uid);

  let monthSnap;
  let existingSnap;
  try {
    [monthSnap, existingSnap] = await Promise.all([getDoc(monthRef), getDoc(docRef)]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      const batch = writeBatch(db);
      if (!monthSnap.exists()) {
        batch.set(monthRef, {
          monthKey,
          createdAt: serverTimestamp(),
        });
      }
      batch.set(docRef, {
        userId: user.uid,
        playerName: safeName,
        bestScore: 0,
        maxTier: 1,
        merges: 0,
        adTitle: safeTitle,
        adDescription: safeDesc,
        adUrl: safeUrl,
        shopName: safeShopName,
        affiliateId: safeAffiliateId,
        shopProducts: safeProducts,
        badgeLabel: safeBadge,
        spotlightActive: safeSpotlight,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  try {
    await updateDoc(docRef, {
      playerName: safeName,
      adTitle: safeTitle,
      adDescription: safeDesc,
      adUrl: safeUrl,
      shopName: safeShopName,
      affiliateId: safeAffiliateId,
      shopProducts: safeProducts,
      badgeLabel: safeBadge,
      spotlightActive: safeSpotlight,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function subscribeHallOfFame(
  onData: (entries: HallOfFameEntry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = HALL_OF_FAME_COLLECTION;
  const q = query(
    collection(db, HALL_OF_FAME_COLLECTION),
    where('lifetimePoints', '>=', 1000000),
    orderBy('lifetimePoints', 'desc'),
    limit(20)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: HallOfFameEntry[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          userId: String(data.userId || d.id),
          playerName: String(data.playerName || 'Legenda 1 Juta'),
          lifetimePoints: Number(data.lifetimePoints || 1000000),
          maxTier: Number(data.maxTier || 11),
          shopName: String(data.shopName || ''),
          promoTitle: String(data.promoTitle || ''),
          promoUrl: String(data.promoUrl || ''),
        };
      });
      onData(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveHallOfFameEntry(
  user: User,
  payload: {
    playerName: string;
    lifetimePoints: number;
    maxTier: number;
    shopName: string;
    promoTitle: string;
    promoUrl: string;
  }
): Promise<void> {
  const safePoints = Math.max(1000000, Math.min(99999999, Math.floor(payload.lifetimePoints)));
  const safeName = sanitizePlayerName(payload.playerName, user.displayName || 'Legenda 1 Juta');
  const safeTier = Math.max(1, Math.min(11, Math.floor(payload.maxTier)));
  const safeShopName = payload.shopName.trim().slice(0, 40);
  const safePromoTitle = payload.promoTitle.trim().slice(0, 60);
  const safePromoUrl = sanitizeCustomAffiliateUrl(payload.promoUrl);

  const docPath = `${HALL_OF_FAME_COLLECTION}/${user.uid}`;
  const docRef = doc(db, HALL_OF_FAME_COLLECTION, user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(docRef, {
        userId: user.uid,
        playerName: safeName,
        lifetimePoints: safePoints,
        maxTier: safeTier,
        shopName: safeShopName,
        promoTitle: safePromoTitle,
        promoUrl: safePromoUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  const prevPoints = Number(existingSnap.data().lifetimePoints || 1000000);
  try {
    await updateDoc(docRef, {
      playerName: safeName,
      lifetimePoints: Math.max(prevPoints, safePoints),
      maxTier: safeTier,
      shopName: safeShopName,
      promoTitle: safePromoTitle,
      promoUrl: safePromoUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function subscribeWeeklyRookieTop5(
  weekKey: string,
  onData: (entries: OnlineLeaderboardEntry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `${WEEKLY_ROOKIE_BOARDS_COLLECTION}/${weekKey}/${ENTRIES_SUBCOLLECTION}`;
  const q = query(
    collection(db, WEEKLY_ROOKIE_BOARDS_COLLECTION, weekKey, ENTRIES_SUBCOLLECTION),
    where('bestScore', '>=', 0),
    orderBy('bestScore', 'desc'),
    limit(5)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries = snapshot.docs.map((d) =>
        mapDocToEntry(d.id, d.data() as Record<string, unknown>)
      );
      onData(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function submitWeeklyRookieScore(
  user: User,
  playerName: string,
  score: number,
  maxTier: number,
  merges: number,
  badgeLabel = '',
  spotlightActive = false
): Promise<void> {
  const weekKey = getWibWeekKey();
  const safeName = sanitizePlayerName(playerName, user.displayName || 'Pemula Hebat');
  const safeScore = Math.max(0, Math.min(9999999, Math.floor(score)));
  const safeTier = Math.max(1, Math.min(11, Math.floor(maxTier)));
  const safeMerges = Math.max(0, Math.min(999999, Math.floor(merges)));
  const safeBadge = badgeLabel.trim().slice(0, 28);

  const weekRef = doc(db, WEEKLY_ROOKIE_BOARDS_COLLECTION, weekKey);
  const docPath = `${WEEKLY_ROOKIE_BOARDS_COLLECTION}/${weekKey}/${ENTRIES_SUBCOLLECTION}/${user.uid}`;
  const docRef = doc(
    db,
    WEEKLY_ROOKIE_BOARDS_COLLECTION,
    weekKey,
    ENTRIES_SUBCOLLECTION,
    user.uid
  );

  let weekSnap;
  let existingSnap;
  try {
    [weekSnap, existingSnap] = await Promise.all([getDoc(weekRef), getDoc(docRef)]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      const batch = writeBatch(db);
      if (!weekSnap.exists()) {
        batch.set(weekRef, {
          weekKey,
          createdAt: serverTimestamp(),
        });
      }
      batch.set(docRef, {
        userId: user.uid,
        playerName: safeName,
        bestScore: safeScore,
        maxTier: safeTier,
        merges: safeMerges,
        adTitle: '',
        adDescription: '',
        adUrl: '',
        shopName: '',
        affiliateId: '',
        shopProducts: [],
        badgeLabel: safeBadge,
        spotlightActive: Boolean(spotlightActive),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  const prevData = existingSnap.data();
  const prevBest = Number(prevData.bestScore || 0);
  const nextBest = Math.max(prevBest, safeScore);
  const nextTier = safeScore >= prevBest ? safeTier : Number(prevData.maxTier || safeTier);
  const nextMerges = safeScore >= prevBest ? safeMerges : Number(prevData.merges || safeMerges);
  const nextBadge = safeBadge || String(prevData.badgeLabel || '').slice(0, 28);

  try {
    await updateDoc(docRef, {
      playerName: safeName,
      bestScore: nextBest,
      maxTier: nextTier,
      merges: nextMerges,
      badgeLabel: nextBadge,
      spotlightActive: Boolean(spotlightActive || prevData.spotlightActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function saveWeeklyRookieAdSlot(
  user: User,
  payload: {
    playerName: string;
    adTitle: string;
    adDescription: string;
    adUrl: string;
    shopName: string;
    affiliateId: string;
    shopProducts: ShopProductItem[];
    badgeLabel?: string;
    spotlightActive?: boolean;
  }
): Promise<void> {
  const weekKey = getWibWeekKey();
  const safeName = sanitizePlayerName(payload.playerName, user.displayName || 'Pemula Hebat');
  const safeTitle = payload.adTitle.trim().slice(0, 60);
  const safeDesc = payload.adDescription.trim().slice(0, 120);
  const safeUrl = sanitizeHttpsUrl(payload.adUrl);
  const safeShopName = payload.shopName.trim().slice(0, 40);
  const safeAffiliateId = sanitizeAffiliateId(payload.affiliateId);
  const safeProducts = sanitizeShopProducts(payload.shopProducts);
  const safeBadge = (payload.badgeLabel || '').trim().slice(0, 28);
  const safeSpotlight = Boolean(payload.spotlightActive);

  const weekRef = doc(db, WEEKLY_ROOKIE_BOARDS_COLLECTION, weekKey);
  const docPath = `${WEEKLY_ROOKIE_BOARDS_COLLECTION}/${weekKey}/${ENTRIES_SUBCOLLECTION}/${user.uid}`;
  const docRef = doc(
    db,
    WEEKLY_ROOKIE_BOARDS_COLLECTION,
    weekKey,
    ENTRIES_SUBCOLLECTION,
    user.uid
  );

  let weekSnap;
  let existingSnap;
  try {
    [weekSnap, existingSnap] = await Promise.all([getDoc(weekRef), getDoc(docRef)]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnap.exists()) {
    try {
      const batch = writeBatch(db);
      if (!weekSnap.exists()) {
        batch.set(weekRef, {
          weekKey,
          createdAt: serverTimestamp(),
        });
      }
      batch.set(docRef, {
        userId: user.uid,
        playerName: safeName,
        bestScore: 0,
        maxTier: 1,
        merges: 0,
        adTitle: safeTitle,
        adDescription: safeDesc,
        adUrl: safeUrl,
        shopName: safeShopName,
        affiliateId: safeAffiliateId,
        shopProducts: safeProducts,
        badgeLabel: safeBadge,
        spotlightActive: safeSpotlight,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
    return;
  }

  try {
    await updateDoc(docRef, {
      playerName: safeName,
      adTitle: safeTitle,
      adDescription: safeDesc,
      adUrl: safeUrl,
      shopName: safeShopName,
      affiliateId: safeAffiliateId,
      shopProducts: safeProducts,
      badgeLabel: safeBadge,
      spotlightActive: safeSpotlight,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function recordChampionSupport(
  user: User,
  targetUid: string,
  kind: 'product_click' | 'referral' = 'product_click'
): Promise<boolean> {
  if (!targetUid || targetUid === user.uid) return false;
  const dateKey = getWibDateKey();
  const logId = `${targetUid}_${user.uid}_${dateKey}`;
  const docRef = doc(db, SUPPORT_LOGS_COLLECTION, logId);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) return false;
    await setDoc(docRef, {
      targetUid,
      supporterUid: user.uid,
      dateKey,
      kind,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function getMySupportCount(userId: string): Promise<{ count: number; capped: boolean }> {
  try {
    const q = query(
      collection(db, SUPPORT_LOGS_COLLECTION),
      where('targetUid', '==', userId),
      limit(20)
    );
    const snap = await getDocs(q);
    return { count: snap.size, capped: snap.size >= 20 };
  } catch {
    return { count: 0, capped: false };
  }
}
