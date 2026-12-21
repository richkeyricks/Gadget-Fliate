import { getFruitTier } from './fruits';
import {
  GiftPoolSourceMode,
  MIXED_CATALOG_600,
} from './shopeeCatalog600';
import {
  ItemCategory,
  OnlineLeaderboardEntry,
  PreferredCategory,
} from './types';

export const SHOPEE_AFFILIATE_ID = '11373231168';
export const SHOPEE_AFFILIATE_ACCOUNT = 'technolog';

const SEEN_GIFTS_STORAGE_KEY = 'gabung_gadget_seen_gifts_v1';
const CUSTOM_DIRECT_GIFTS_KEY = 'gabung_gadget_custom_direct_gifts_v1';

export const PRODUCT_CATEGORIES: PreferredCategory[] = [
  'Semua',
  'HP & Gadget',
  'Alat Gaming',
  'TV & Hiburan',
  'PC & Komputer',
  'Elektronik Rumah',
];

export function buildShopeeAffiliateUrl(
  keyword: string,
  subTag: string,
  customAffiliateId?: string,
  customAccountTag?: string
): string {
  const originUrl = `https://shopee.co.id/search?keyword=${encodeURIComponent(
    keyword
  )}&officialMall=true&sortBy=sales`;
  return wrapWithShopeeAffiliateRedirect(
    originUrl,
    subTag,
    customAffiliateId,
    customAccountTag
  );
}

export function wrapWithShopeeAffiliateRedirect(
  originUrl: string,
  subTag: string,
  customAffiliateId?: string,
  customAccountTag?: string
): string {
  const cleanId =
    customAffiliateId && /^[0-9]{4,20}$/.test(customAffiliateId.trim())
      ? customAffiliateId.trim()
      : SHOPEE_AFFILIATE_ID;
  const cleanAccount =
    customAccountTag && customAccountTag.trim().length > 0
      ? customAccountTag.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20)
      : SHOPEE_AFFILIATE_ACCOUNT;
  const cleanSubTag = subTag.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 36) || 'promo';

  return `https://s.shopee.co.id/an_redir?origin_link=${encodeURIComponent(
    originUrl
  )}&affiliate_id=${cleanId}&sub_id=${cleanAccount}_${cleanSubTag}`;
}

export function isDirectAffiliateShortOrTrackedUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith('https://s.shopee.co.id/') ||
    lower.startsWith('https://shope.ee/') ||
    lower.startsWith('https://id.shp.ee/') ||
    lower.includes('affiliate_id=') ||
    lower.includes('utm_source=')
  );
}

export function isExactDirectShopeeProductPage(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith('https://s.shopee.co.id/') ||
    lower.startsWith('https://shope.ee/') ||
    lower.startsWith('https://id.shp.ee/') ||
    /-i\.\d+\.\d+/i.test(lower) ||
    /\/product\/\d+\/\d+/i.test(lower)
  );
}

export interface ShopeeFeaturedItem {
  id: string;
  tierLevel: number;
  itemCategory: ItemCategory;
  title: string;
  category: string;
  highlight: string;
  commissionLabel: string;
  promoLabel?: string;
  customUrl: string;
  affiliateId?: string;
  shopName?: string;
  rankBadge?: number;
  ownerUid?: string;
  spotlightActive?: boolean;
  sourceMode?: GiftPoolSourceMode;
}

export function resolveAffiliateLink(
  item: ShopeeFeaturedItem,
  subTag: string
): string {
  const catSlug = item.itemCategory
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 10);
  const trackedTag = `${subTag}_${catSlug}`;

  const url = item.customUrl.trim();
  if (!url.startsWith('https://')) {
    return buildShopeeAffiliateUrl(
      item.title,
      trackedTag,
      item.affiliateId,
      item.shopName
    );
  }
  if (isDirectAffiliateShortOrTrackedUrl(url)) {
    return url;
  }
  return wrapWithShopeeAffiliateRedirect(
    url,
    trackedTag,
    item.affiliateId,
    item.shopName
  );
}

// High-commission items covering all 5 categories for default top showcase strip
export const SHOPEE_FEATURED_ITEMS: ShopeeFeaturedItem[] = [
  {
    id: 'hp-gaming-5g-official',
    tierLevel: 5,
    itemCategory: 'HP & Gadget',
    title: 'HP Gaming 5G AMOLED 8/256GB Garansi Resmi',
    category: 'HP & Gadget · Produk Unggulan',
    highlight: 'Layar 120Hz mulus & fast charging, paling dicari gamer',
    commissionLabel: 'Komisi Tinggi · Official Store',
    promoLabel: 'Flash Deal · Harga Spesial Hari Ini',
    customUrl:
      'https://shopee.co.id/search?keyword=HP%20Gaming%205G%20RAM%208GB%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'tablet-stylus-belajar',
    tierLevel: 8,
    itemCategory: 'HP & Gadget',
    title: 'Tablet Layar Lebar + Stylus Belajar & Gaming',
    category: 'HP & Gadget · Favorit Anak',
    highlight: 'Cocok untuk menggambar, belajar & main game santai',
    commissionLabel: 'Komisi Tinggi · Official Mall',
    promoLabel: 'Diskon Terbatas · Bonus Case & Stylus',
    customUrl:
      'https://shopee.co.id/search?keyword=Tablet%20Android%20Resmi%20Stylus%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'gamepad-hall-effect',
    tierLevel: 4,
    itemCategory: 'Alat Gaming',
    title: 'Gamepad Wireless Hall-Effect & Mouse RGB Pro',
    category: 'Alat Gaming · Laris Manis',
    highlight: 'Respons cepat anti-drift untuk HP, Tablet & PC',
    commissionLabel: 'Komisi Ekstra · Gaming Gear',
    promoLabel: 'Promo Panas · Mulai 100rb-an',
    customUrl:
      'https://shopee.co.id/search?keyword=Gamepad%20Wireless%20Hall%20Effect%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'keyboard-headset-gaming',
    tierLevel: 2,
    itemCategory: 'Alat Gaming',
    title: 'Keyboard Mechanical RGB & Headset Gaming 7.1',
    category: 'Alat Gaming · Best Seller',
    highlight: 'Switch empuk dan suara jernih untuk mabar seru',
    commissionLabel: 'Komisi Tinggi · Gaming Gear',
    promoLabel: 'Paket Hemat · Diskon s/d 40%',
    customUrl:
      'https://shopee.co.id/search?keyword=Keyboard%20Mechanical%20RGB%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'smart-tv-4k-43',
    tierLevel: 9,
    itemCategory: 'TV & Hiburan',
    title: 'Xiaomi / TCL Smart TV 4K 43 Inch Official Mall',
    category: 'TV & Hiburan · High Ticket',
    highlight: 'Best-seller keluarga, cocok untuk YouTube & konsol game',
    commissionLabel: 'Komisi Tinggi · Produk Mall Resmi',
    promoLabel: 'Promo Panas · Diskon Kilat TV 4K',
    customUrl:
      'https://shopee.co.id/search?keyword=Smart%20TV%2043%20Inch%204K%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'soundbar-tv-box-4k',
    tierLevel: 9,
    itemCategory: 'TV & Hiburan',
    title: 'Soundbar Bluetooth Home Theater & TV Box 4K',
    category: 'TV & Hiburan · Audio Visual',
    highlight: 'Bass menggelegar bikin ruang tamu seperti bioskop',
    commissionLabel: 'Komisi Ekstra · Official Store',
    promoLabel: 'Harga Spesial · Gratis Ongkir',
    customUrl:
      'https://shopee.co.id/search?keyword=Soundbar%20Bluetooth%20TV%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'pc-gaming-rtx-set',
    tierLevel: 10,
    itemCategory: 'PC & Komputer',
    title: 'PC Gaming Fullset RGB Ryzen + Monitor',
    category: 'PC & Komputer · High Ticket',
    highlight: 'Siap rakit langsung pakai untuk gaming & desain kreatif',
    commissionLabel: 'Komisi Tinggi · Paket Lengkap',
    promoLabel: 'Diskon Terbatas · Gratis Rakit RGB',
    customUrl:
      'https://shopee.co.id/search?keyword=PC%20Gaming%20Fullset%20Monitor%20RGB&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'monitor-gaming-165hz',
    tierLevel: 10,
    itemCategory: 'PC & Komputer',
    title: 'Monitor Gaming IPS 24" 165Hz & SSD NVMe Cepat',
    category: 'PC & Komputer · Upgrade Setup',
    highlight: 'Refresh rate tinggi bikin gerakan game super halus',
    commissionLabel: 'Komisi Tinggi · Official Store',
    promoLabel: 'Flash Sale · Potongan Langsung',
    customUrl:
      'https://shopee.co.id/search?keyword=Monitor%20Gaming%2024%20Inch%20165Hz%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'air-fryer-blender-mall',
    tierLevel: 6,
    itemCategory: 'Elektronik Rumah',
    title: 'Philips / Midea Air Fryer & Blender Digital',
    category: 'Elektronik Rumah · Komisi Ekstra',
    highlight: 'Favorit ibu rumah tangga, hemat listrik & garansi resmi',
    commissionLabel: 'Komisi Tinggi · Elektronik Dapur',
    promoLabel: 'Hemat s/d 45% · Stok Terbatas',
    customUrl:
      'https://shopee.co.id/search?keyword=Philips%20Air%20Fryer%20Digital%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
  {
    id: 'kulkas-inverter-mall',
    tierLevel: 11,
    itemCategory: 'Elektronik Rumah',
    title: 'Kulkas 2 Pintu Inverter Hemat Listrik Resmi',
    category: 'Elektronik Rumah · High Ticket',
    highlight: 'Pendinginan merata, irit daya & gratis ongkir kargo',
    commissionLabel: 'Komisi Maksimal · Home Appliance',
    promoLabel: 'Promo Kargo · Potongan Harga Resmi',
    customUrl:
      'https://shopee.co.id/search?keyword=Kulkas%202%20Pintu%20Inverter%20Official&officialMall=true&sortBy=sales',
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: 'Akun Technolog',
    sourceMode: 'direct_catalog',
  },
];

function inferCategoryFromText(text: string): {
  category: ItemCategory;
  tierLevel: number;
} {
  const low = text.toLowerCase();
  if (/mouse|keyboard|gamepad|joystick|headset|gaming/.test(low)) {
    return { category: 'Alat Gaming', tierLevel: 4 };
  }
  if (/tv|soundbar|speaker|proyektor|projector|chromecast|hdmi/.test(low)) {
    return { category: 'TV & Hiburan', tierLevel: 9 };
  }
  if (/pc|laptop|monitor|ssd|nvme|ram|router|macbook|ryzen|rtx/.test(low)) {
    return { category: 'PC & Komputer', tierLevel: 10 };
  }
  if (/kulkas|blender|rice cooker|air fryer|ac |mesin cuci|vacuum|dispenser|kompor/.test(low)) {
    return { category: 'Elektronik Rumah', tierLevel: 11 };
  }
  return { category: 'HP & Gadget', tierLevel: 5 };
}

function extractTitleFromShopeeUrl(url: string, fallbackIndex: number): string {
  try {
    const u = new URL(url);
    const path = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    if (path && !path.startsWith('an_redir') && !path.startsWith('product/')) {
      const cleaned = path
        .replace(/-i\.\d+\.\d+.*$/i, '')
        .replace(/[-_]+/g, ' ')
        .trim();
      if (cleaned.length >= 4) {
        return cleaned.slice(0, 68);
      }
    }
  } catch {
    // ignore invalid URL parse
  }
  return `Produk Pilihan Shopee #${fallbackIndex + 1}`;
}

export interface CustomDirectProductInput {
  title: string;
  url: string;
  itemCategory: ItemCategory;
  tierLevel: number;
}

export function parseCustomDirectGiftLines(rawText: string): CustomDirectProductInput[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 600);

  const parsed: CustomDirectProductInput[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split('|').map((p) => p.trim());
    let title = '';
    let url = '';
    let categoryHint = '';

    if (parts.length >= 2) {
      title = parts[0];
      url = parts[1];
      categoryHint = parts[2] || parts[0];
    } else {
      url = parts[0];
      title = extractTitleFromShopeeUrl(url, i);
      categoryHint = title;
    }

    if (!/^https:\/\/(s\.shopee\.co\.id|shopee\.co\.id|shope\.ee|id\.shp\.ee)\//i.test(url)) {
      continue;
    }

    const matchedCategory = PRODUCT_CATEGORIES.find(
      (cat) => cat !== 'Semua' && cat.toLowerCase() === categoryHint.toLowerCase()
    );
    const inferred = inferCategoryFromText(`${title} ${categoryHint} ${url}`);
    const itemCategory: ItemCategory =
      matchedCategory && matchedCategory !== 'Semua'
        ? matchedCategory
        : inferred.category;

    parsed.push({
      title: (title || extractTitleFromShopeeUrl(url, i)).slice(0, 80),
      url,
      itemCategory,
      tierLevel: inferred.tierLevel,
    });
  }
  return parsed;
}

export function loadCustomDirectGiftItems(): ShopeeFeaturedItem[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_DIRECT_GIFTS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as CustomDirectProductInput[];
    if (!Array.isArray(list)) return [];
    return list.map((item, idx) => ({
      id: `direct_custom_${idx + 1}`,
      tierLevel: item.tierLevel || 5,
      itemCategory: item.itemCategory || 'HP & Gadget',
      title: item.title,
      category: `${item.itemCategory} · Link Produk Langsung`,
      highlight: 'Terhubung langsung ke halaman produk Shopee (1 klik siap cek/beli)',
      commissionLabel: 'Link Produk Langsung',
      promoLabel: '1-Klik Langsung Halaman Produk',
      customUrl: item.url,
      affiliateId: SHOPEE_AFFILIATE_ID,
      shopName: SHOPEE_AFFILIATE_ACCOUNT,
      sourceMode: 'direct_link',
    }));
  } catch {
    return [];
  }
}

export function saveCustomDirectGiftLines(rawText: string): CustomDirectProductInput[] {
  const parsed = parseCustomDirectGiftLines(rawText);
  try {
    window.localStorage.setItem(CUSTOM_DIRECT_GIFTS_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage quota errors
  }
  return parsed;
}

export function clearCustomDirectGiftItems(): void {
  try {
    window.localStorage.removeItem(CUSTOM_DIRECT_GIFTS_KEY);
  } catch {
    // ignore
  }
}

export function getCustomDirectGiftRawText(): string {
  const items = loadCustomDirectGiftItems();
  return items
    .map((item) => `${item.title} | ${item.customUrl} | ${item.itemCategory}`)
    .join('\n');
}

function loadSeenGiftIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SEEN_GIFTS_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveSeenGiftIds(ids: string[]): void {
  try {
    window.localStorage.setItem(
      SEEN_GIFTS_STORAGE_KEY,
      JSON.stringify(ids.slice(-650))
    );
  } catch {
    // ignore storage errors
  }
}

export function getUniqueGiftsSeenCount(): number {
  return loadSeenGiftIds().length;
}

export function getTotalMixedGiftCatalogSize(): number {
  return MIXED_CATALOG_600.length + loadCustomDirectGiftItems().length;
}

export function getMaxShopProductsForRank(rank: number, extraSlots = 0): number {
  if (rank < 1 || rank > 10) return 0;
  return Math.min(10, Math.max(1, 11 - rank) + Math.max(0, extraSlots));
}

export function buildTop10ShowcasePool(
  top10: OnlineLeaderboardEntry[],
  preferredCategory: PreferredCategory = 'Semua'
): ShopeeFeaturedItem[] {
  const championItems: ShopeeFeaturedItem[] = [];

  top10.forEach((entry, idx) => {
    const rank = idx + 1;
    const quota = getMaxShopProductsForRank(rank);
    if (!entry.shopProducts || entry.shopProducts.length === 0) return;

    const allowedSlice = entry.shopProducts.slice(0, quota);
    allowedSlice.forEach((prod, pIdx) => {
      const inferredCategory = getFruitTier(prod.tierLevel).category;
      championItems.push({
        id: `top${rank}_${entry.userId.slice(0, 6)}_${pIdx}`,
        tierLevel: prod.tierLevel,
        itemCategory: inferredCategory,
        title: prod.title,
        category: entry.shopName
          ? `Juara #${rank} · ${entry.shopName}`
          : `Juara #${rank} · ${entry.playerName}`,
        highlight: entry.adTitle || `Pilihan langsung Juara #${rank} (${entry.playerName})`,
        commissionLabel: `Link Direct Juara #${rank}`,
        promoLabel: prod.promoLabel || 'Penawaran Spesial Juara Top 10',
        customUrl: prod.customUrl,
        affiliateId: entry.affiliateId || SHOPEE_AFFILIATE_ID,
        shopName: entry.shopName || entry.playerName,
        rankBadge: rank,
        ownerUid: entry.userId,
        spotlightActive: Boolean(entry.spotlightActive),
        sourceMode: 'direct_link',
      });
    });
  });

  if (preferredCategory !== 'Semua') {
    const matchingChampions = championItems.filter(
      (item) => item.itemCategory === preferredCategory
    );
    const matchingBuiltIns = SHOPEE_FEATURED_ITEMS.filter(
      (item) => item.itemCategory === preferredCategory
    );
    const merged = [...matchingChampions, ...matchingBuiltIns];
    if (merged.length > 0) {
      return merged;
    }
  }

  if (championItems.length >= 6) {
    return championItems;
  }

  const combined = [...championItems];
  for (const fallback of SHOPEE_FEATURED_ITEMS) {
    if (combined.length >= 6) break;
    combined.push(fallback);
  }
  return combined;
}

let lastPickedGiftId: string | null = null;
let lastPickedSourceMode: GiftPoolSourceMode | null = null;

export function pickRandomShopeeGift(
  pool: ShopeeFeaturedItem[],
  preferredTier?: number,
  preferredCategory: PreferredCategory = 'Semua',
  forceSourceMode?: GiftPoolSourceMode
): ShopeeFeaturedItem {
  const customDirect = loadCustomDirectGiftItems();
  const championOnly = pool.filter((item) => item.rankBadge !== undefined);

  // Combine 600 mixed catalog items + any imported direct product links + Top 10 champion links
  const builtIn600AsFeatured: ShopeeFeaturedItem[] = MIXED_CATALOG_600.map((draft) => ({
    ...draft,
    affiliateId: SHOPEE_AFFILIATE_ID,
    shopName: SHOPEE_AFFILIATE_ACCOUNT,
  }));

  const unifiedDeck: ShopeeFeaturedItem[] = [
    ...customDirect,
    ...championOnly,
    ...builtIn600AsFeatured,
  ];

  // Apply category preference if chosen
  const catFiltered =
    preferredCategory !== 'Semua'
      ? unifiedDeck.filter((item) => item.itemCategory === preferredCategory)
      : unifiedDeck;
  const baseDeck = catFiltered.length > 0 ? catFiltered : unifiedDeck;

  // Determine alternating/mixed mode (unless forced, e.g., wheel spin)
  let desiredMode: GiftPoolSourceMode | null = forceSourceMode ?? null;
  if (!desiredMode) {
    if (customDirect.length > 0 && Math.random() < 0.5) {
      desiredMode = 'direct_link';
    } else if (lastPickedSourceMode === 'direct_catalog' || lastPickedSourceMode === 'direct_link') {
      desiredMode = 'category_wheel';
    } else {
      desiredMode = Math.random() < 0.5 ? 'direct_catalog' : 'category_wheel';
    }
  }

  // Filter out recently seen gifts so players never get the same product repeatedly
  let seenIds = new Set(loadSeenGiftIds());
  let unseenPool = baseDeck.filter(
    (item) => !seenIds.has(item.id) && item.id !== lastPickedGiftId
  );

  // If all items in this category have been seen, reset deck for fresh rotation
  if (unseenPool.length === 0) {
    const baseIds = new Set(baseDeck.map((item) => item.id));
    const keptOthers = loadSeenGiftIds().filter((id) => !baseIds.has(id));
    saveSeenGiftIds(keptOthers);
    seenIds = new Set(keptOthers);
    unseenPool = baseDeck.filter((item) => item.id !== lastPickedGiftId);
  }

  // Prefer matching sourceMode (Direct Product vs Category/Wheel) so gifts constantly vary
  const modeCandidates = unseenPool.filter((item) =>
    desiredMode === 'direct_link'
      ? item.sourceMode === 'direct_link' || item.sourceMode === 'direct_catalog'
      : item.sourceMode === desiredMode
  );

  let finalPool = modeCandidates.length > 0 ? modeCandidates : unseenPool;

  // Occasionally give 25% weight to Top 10 Champion products if unseen
  const unseenChampions = finalPool.filter((item) => item.rankBadge !== undefined);
  if (unseenChampions.length > 0 && Math.random() < 0.25) {
    finalPool = unseenChampions;
  } else if (preferredTier && Math.random() < 0.45) {
    const tierMatches = finalPool.filter((item) => item.tierLevel === preferredTier);
    if (tierMatches.length > 0) {
      finalPool = tierMatches;
    }
  }

  const chosen =
    finalPool[Math.floor(Math.random() * finalPool.length)] || SHOPEE_FEATURED_ITEMS[0];

  lastPickedGiftId = chosen.id;
  lastPickedSourceMode = chosen.sourceMode ?? 'direct_catalog';

  const updatedSeen = [...loadSeenGiftIds().filter((id) => id !== chosen.id), chosen.id];
  saveSeenGiftIds(updatedSeen);

  return chosen;
}
