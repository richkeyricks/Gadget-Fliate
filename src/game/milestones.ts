import { drawGadgetFliateCanvasWordmark } from '../components/GadgetFliateWordmark';
import { wrapWithShopeeAffiliateRedirect } from './shopee';

export interface ScoreMilestoneTier {
  tier: number;
  targetPoints: number;
  title: string;
  promoPackTitle: string;
  promoPackDesc: string;
  promoHubUrl: string;
  rewardCoins: number;
  rewardBombs: number;
  rewardZaps: number;
  rewardShakes: number;
  starterScoreBonus: number;
  extraTop10Slots: number;
  hasCertificate?: boolean;
  hasHallOfFame?: boolean;
}

export const SCORE_MILESTONE_TIERS: ScoreMilestoneTier[] = [
  {
    tier: 1,
    targetPoints: 100_000,
    title: 'Pemburu Diskon',
    promoPackTitle: 'Pusat Voucher Gratis Ongkir & Cashback Harian',
    promoPackDesc: 'Klaim voucher bebas ongkir & potongan belanja harian resmi di Shopee.',
    promoHubUrl: 'https://shopee.co.id/m/gratis-ongkir',
    rewardCoins: 50,
    rewardBombs: 1,
    rewardZaps: 0,
    rewardShakes: 0,
    starterScoreBonus: 0,
    extraTop10Slots: 0,
  },
  {
    tier: 2,
    targetPoints: 200_000,
    title: 'Kolektor Promo',
    promoPackTitle: 'Halaman Flash Sale Resmi & Cuci Gudang',
    promoPackDesc: 'Akses langsung etalase Flash Sale Shopee dengan harga termurah tiap jam.',
    promoHubUrl: 'https://shopee.co.id/flash_sale',
    rewardCoins: 75,
    rewardBombs: 0,
    rewardZaps: 1,
    rewardShakes: 0,
    starterScoreBonus: 0,
    extraTop10Slots: 0,
  },
  {
    tier: 3,
    targetPoints: 300_000,
    title: 'Penjelajah Mall',
    promoPackTitle: 'Shopee Mall Gadget 100% Ori + Voucher Toko',
    promoPackDesc: 'Pilihan toko resmi bergaransi ori lengkap dengan klaim voucher toko.',
    promoHubUrl: 'https://shopee.co.id/mall',
    rewardCoins: 100,
    rewardBombs: 0,
    rewardZaps: 0,
    rewardShakes: 1,
    starterScoreBonus: 100,
    extraTop10Slots: 0,
  },
  {
    tier: 4,
    targetPoints: 400_000,
    title: 'Sultan Voucher',
    promoPackTitle: 'Katalog Gadget Diskon Besar 50%–70%',
    promoPackDesc: 'Daftar gadget & aksesori terlaris dengan potongan harga besar Official Mall.',
    promoHubUrl:
      'https://shopee.co.id/search?keyword=Gadget%20Diskon%20Official&officialMall=true&sortBy=sales',
    rewardCoins: 120,
    rewardBombs: 1,
    rewardZaps: 1,
    rewardShakes: 0,
    starterScoreBonus: 100,
    extraTop10Slots: 1,
  },
  {
    tier: 5,
    targetPoints: 500_000,
    title: 'Master 500K',
    promoPackTitle: 'Paket Bundling Hemat Gaming & Rumah',
    promoPackDesc: 'Kumpulan bundling hemat gear gaming & elektronik rumah + Sertifikat 500K.',
    promoHubUrl:
      'https://shopee.co.id/search?keyword=Paket%20Bundling%20Gaming%20Official&officialMall=true&sortBy=sales',
    rewardCoins: 150,
    rewardBombs: 1,
    rewardZaps: 0,
    rewardShakes: 1,
    starterScoreBonus: 200,
    extraTop10Slots: 0,
    hasCertificate: true,
  },
  {
    tier: 6,
    targetPoints: 600_000,
    title: 'Kurator Viral',
    promoPackTitle: 'Elektronik Viral & Best-Seller Minggu Ini',
    promoPackDesc: 'Produk elektronik yang sedang tren diburu pembeli + tambah slot link Top 10.',
    promoHubUrl:
      'https://shopee.co.id/search?keyword=Elektronik%20Viral%20Terlaris&officialMall=true&sortBy=sales',
    rewardCoins: 180,
    rewardBombs: 2,
    rewardZaps: 0,
    rewardShakes: 0,
    starterScoreBonus: 200,
    extraTop10Slots: 1,
  },
  {
    tier: 7,
    targetPoints: 700_000,
    title: 'Jawara Kilat',
    promoPackTitle: 'Super Brand Day Elektronik & Smart TV Resmi',
    promoPackDesc: 'Promo brand day resmi untuk Smart TV, audio & perlengkapan hiburan keluarga.',
    promoHubUrl:
      'https://shopee.co.id/search?keyword=Smart%20TV%20Brand%20Day%20Official&officialMall=true&sortBy=sales',
    rewardCoins: 200,
    rewardBombs: 0,
    rewardZaps: 2,
    rewardShakes: 1,
    starterScoreBonus: 250,
    extraTop10Slots: 0,
  },
  {
    tier: 8,
    targetPoints: 800_000,
    title: 'Elite Gadget',
    promoPackTitle: 'Promo High-Ticket PC Gaming & Smart Home',
    promoPackDesc: 'Etalase PC Gaming, Monitor & Smart Home plus +2 slot link produk di Top 10.',
    promoHubUrl:
      'https://shopee.co.id/search?keyword=PC%20Gaming%20Smart%20Home%20Official&officialMall=true&sortBy=sales',
    rewardCoins: 250,
    rewardBombs: 1,
    rewardZaps: 1,
    rewardShakes: 1,
    starterScoreBonus: 300,
    extraTop10Slots: 2,
  },
  {
    tier: 9,
    targetPoints: 900_000,
    title: 'Hampir Sejuta',
    promoPackTitle: 'Akses Prioritas Promo Puncak & Voucher Ekstra',
    promoPackDesc: 'Akses cepat pusat promo Shopee menjelang panggung puncak Legenda 1 Juta.',
    promoHubUrl: 'https://shopee.co.id/m/promo-puncak',
    rewardCoins: 300,
    rewardBombs: 2,
    rewardZaps: 2,
    rewardShakes: 1,
    starterScoreBonus: 400,
    extraTop10Slots: 0,
  },
  {
    tier: 10,
    targetPoints: 1_000_000,
    title: 'Legenda 1 Juta',
    promoPackTitle: 'Akses VIP Semua Hub Promo & Panggung Hall of Fame',
    promoPackDesc:
      'Puncak tertinggi! Pasang link toko di Hall of Fame 1 Juta, +3 Slot Top 10 & Sertifikat Resmi.',
    promoHubUrl: 'https://shopee.co.id/m/gratis-ongkir',
    rewardCoins: 500,
    rewardBombs: 3,
    rewardZaps: 3,
    rewardShakes: 2,
    starterScoreBonus: 500,
    extraTop10Slots: 3,
    hasCertificate: true,
    hasHallOfFame: true,
  },
];

export function resolveMilestoneShopeeLink(tier: ScoreMilestoneTier): string {
  return wrapWithShopeeAffiliateRedirect(tier.promoHubUrl, `tier${tier.tier}_promo`);
}

export interface MilestoneProgressSummary {
  lifetimePoints: number;
  currentUnlockedTier: number;
  nextTierSpec: ScoreMilestoneTier | null;
  progressInStepPct: number;
  pointsToNextTier: number;
  claimableTiers: ScoreMilestoneTier[];
  starterScoreBonus: number;
  extraTop10Slots: number;
}

export function getMilestoneProgress(
  lifetimePoints: number,
  claimedMilestoneTiers: number[]
): MilestoneProgressSummary {
  const safePoints = Math.max(0, Math.floor(lifetimePoints));
  const claimedSet = new Set(claimedMilestoneTiers);

  let currentUnlockedTier = 0;
  for (const spec of SCORE_MILESTONE_TIERS) {
    if (safePoints >= spec.targetPoints) {
      currentUnlockedTier = spec.tier;
    }
  }

  const nextTierSpec =
    SCORE_MILESTONE_TIERS.find((spec) => safePoints < spec.targetPoints) ?? null;

  const prevThreshold = nextTierSpec ? (nextTierSpec.tier - 1) * 100_000 : 1_000_000;
  const nextThreshold = nextTierSpec ? nextTierSpec.targetPoints : 1_000_000;
  const progressInStepPct = nextTierSpec
    ? Math.min(
        100,
        Math.max(0, ((safePoints - prevThreshold) / (nextThreshold - prevThreshold)) * 100)
      )
    : 100;

  const pointsToNextTier = nextTierSpec ? Math.max(0, nextThreshold - safePoints) : 0;

  const claimableTiers = SCORE_MILESTONE_TIERS.filter(
    (spec) => safePoints >= spec.targetPoints && !claimedSet.has(spec.tier)
  );

  let starterScoreBonus = 0;
  let extraTop10Slots = 0;
  for (const spec of SCORE_MILESTONE_TIERS) {
    if (claimedSet.has(spec.tier)) {
      starterScoreBonus = Math.max(starterScoreBonus, spec.starterScoreBonus);
      extraTop10Slots += spec.extraTop10Slots;
    }
  }

  return {
    lifetimePoints: safePoints,
    currentUnlockedTier,
    nextTierSpec,
    progressInStepPct,
    pointsToNextTier,
    claimableTiers,
    starterScoreBonus,
    extraTop10Slots,
  };
}

export async function shareOrDownloadMilestoneCertificate(params: {
  tier: ScoreMilestoneTier;
  playerName: string;
  lifetimePoints: number;
  referralCode: string;
}): Promise<'shared' | 'downloaded'> {
  const { tier, playerName, lifetimePoints, referralCode } = params;
  const width = 640;
  const height = 820;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'downloaded';

  const isMillion = tier.tier >= 10;

  // Royal gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  if (isMillion) {
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(0.45, '#312E81');
    bg.addColorStop(1, '#78350F');
  } else {
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(0.55, '#0C4A6E');
    bg.addColorStop(1, '#1E1B4B');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer golden certificate frame
  ctx.strokeStyle = isMillion ? '#FACC15' : '#38BDF8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(22, 22, width - 44, height - 44, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(38, 38, width - 76, height - 76, 24);
  ctx.stroke();

  // Brand wordmark
  drawGadgetFliateCanvasWordmark(ctx, width * 0.5, 98, 38);

  ctx.fillStyle = isMillion ? '#FDE047' : '#BAE6FD';
  ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    isMillion ? 'SERTIFIKAT RESMI HALL OF FAME' : 'SERTIFIKAT PENCAPAIAN RESMI',
    width * 0.5,
    132
  );

  // Central Seal Badge
  ctx.fillStyle = isMillion ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.arc(width * 0.5, 250, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isMillion ? '#FACC15' : '#38BDF8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "Fredoka", sans-serif';
  ctx.fillText(`LV.${tier.tier}`, width * 0.5, 260);
  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tier.title.toUpperCase(), width * 0.5, 286);

  // Recipient block
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.roundRect(64, 354, width - 128, 250, 28);
  ctx.fill();

  ctx.fillStyle = '#78716C';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DIBERIKAN KEPADA PEMAIN TERBAIK', width * 0.5, 396);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 34px "Fredoka", sans-serif';
  ctx.fillText(playerName.slice(0, 24) || 'Juara GadgetAffiliate', width * 0.5, 444);

  ctx.fillStyle = '#EA580C';
  ctx.font = '700 48px "Fredoka", sans-serif';
  ctx.fillText(`${lifetimePoints.toLocaleString('id-ID')} Poin`, width * 0.5, 514);

  ctx.fillStyle = '#047857';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Menembus Tingkat ${tier.tier} (${tier.targetPoints.toLocaleString('id-ID')} Poin)`,
    width * 0.5,
    562
  );

  // Perks note
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Hadiah Aktif: +${tier.starterScoreBonus} Skor Awal & Paket Promo Shopee`, width * 0.5, 654);

  ctx.fillStyle = '#FACC15';
  ctx.font = '700 18px "Fredoka", sans-serif';
  ctx.fillText(`Kode Undangan: ${referralCode}`, width * 0.5, 696);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('© By Richkeyrick · www.Richkeyrick.com', width * 0.5, 742);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return 'downloaded';

  const file = new File(
    [blob],
    `sertifikat-gadgetaffiliate-lv${tier.tier}-${tier.targetPoints}.png`,
    { type: 'image/png' }
  );

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `Sertifikat ${tier.title} GadgetAffiliate`,
        text: `Aku resmi menembus Tingkat ${tier.tier} (${tier.targetPoints.toLocaleString('id-ID')} Poin) di GadgetAffiliate!`,
        files: [file],
      });
      return 'shared';
    } catch {
      // Fallback to download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sertifikat-gadgetaffiliate-lv${tier.tier}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return 'downloaded';
}
