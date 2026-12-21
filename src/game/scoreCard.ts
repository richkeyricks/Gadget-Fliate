import { drawGadgetFliateCanvasWordmark } from '../components/GadgetFliateWordmark';
import { getCityThemeForLevel } from './cityBackdrop';
import { getFruitTier } from './fruits';
import { getLevelRankInfo } from './levels';

export async function shareOrDownloadScoreCard(params: {
  score: number;
  level: number;
  maxTier: number;
  merges: number;
  referralCode: string;
}): Promise<'shared' | 'downloaded'> {
  const { score, level, maxTier, merges, referralCode } = params;
  const width = 600;
  const height = 760;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'downloaded';

  const city = getCityThemeForLevel(level);
  const rank = getLevelRankInfo(level);
  const tier = getFruitTier(maxTier);

  // Gradient Card Background
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0F172A');
  bg.addColorStop(0.55, '#1E1B4B');
  bg.addColorStop(1, '#7C2D12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Decorative Soft Circles
  ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
  ctx.beginPath();
  ctx.arc(520, 120, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath();
  ctx.arc(90, 620, 120, 0, Math.PI * 2);
  ctx.fill();

  // Outer Frame
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(24, 24, width - 48, height - 48, 36);
  ctx.stroke();

  // Wordmark Header + Subtitle
  drawGadgetFliateCanvasWordmark(ctx, width * 0.5, 86, 36);
  ctx.fillStyle = '#FACC15';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KARTU JUARA BULANAN', width * 0.5, 110);

  // Rank & Level Pill
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(110, 124, width - 220, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Level ${level.toLocaleString('id-ID')} · ${city.name}`, width * 0.5, 152);

  // Big Score Box
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.roundRect(64, 206, width - 128, 220, 28);
  ctx.fill();

  ctx.fillStyle = '#78716C';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SKOR AKHIR', width * 0.5, 256);

  ctx.fillStyle = '#EA580C';
  ctx.font = '700 72px "Fredoka", sans-serif';
  ctx.fillText(score.toLocaleString('id-ID'), width * 0.5, 342);

  ctx.fillStyle = '#047857';
  ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Gelar: ${rank.rankTitle}`, width * 0.5, 392);

  // Gadget & Merges Stats
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(64, 456, width - 128, 134, 24);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PERANGKAT TERTINGGI', width * 0.5, 496);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px "Fredoka", sans-serif';
  ctx.fillText(tier.name, width * 0.5, 536);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${merges}x Gabungan Berhasil`, width * 0.5, 570);

  // Footer Invite CTA
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tantang Temanmu & Kalahkan Skor Ini!', width * 0.5, 650);

  ctx.fillStyle = '#FACC15';
  ctx.font = '700 20px "Fredoka", sans-serif';
  ctx.fillText(`Kode Undangan: ${referralCode}`, width * 0.5, 680);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('© By Richkeyrick · www.Richkeyrick.com', width * 0.5, 712);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );

  if (!blob) return 'downloaded';

  const file = new File([blob], `kartu-juara-gadgetaffiliate-${score}.png`, {
    type: 'image/png',
  });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'Kartu Juara GadgetAffiliate',
        text: `Skorku ${score.toLocaleString('id-ID')} di GadgetAffiliate! Pakai kode ${referralCode} untuk bonus awal.`,
        files: [file],
      });
      return 'shared';
    } catch {
      // Fallback to direct download if user canceled share sheet
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kartu-juara-gadget-${score}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return 'downloaded';
}
