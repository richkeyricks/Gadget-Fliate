const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export interface GoldenHourWindow {
  label: string;
  startMinutes: number; // minutes from 00:00 WIB
  endMinutes: number;
}

export const GOLDEN_HOUR_WINDOWS: GoldenHourWindow[] = [
  { label: 'Siang Emas', startMinutes: 12 * 60, endMinutes: 13 * 60 + 30 }, // 12:00 - 13:30 WIB
  { label: 'Malam Emas', startMinutes: 18 * 60 + 30, endMinutes: 21 * 60 }, // 18:30 - 21:00 WIB
];

export interface GoldenHourStatus {
  active: boolean;
  label: string;
  coinMultiplier: number;
  extraShopeeCrates: number;
  countdownText: string;
  scheduleSummary: string;
}

function formatHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(safe / 3600)).padStart(2, '0');
  const mm = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function getGoldenHourStatus(now: Date = new Date()): GoldenHourStatus {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  const currentSeconds =
    wib.getUTCHours() * 3600 + wib.getUTCMinutes() * 60 + wib.getUTCSeconds();

  for (const w of GOLDEN_HOUR_WINDOWS) {
    const startSec = w.startMinutes * 60;
    const endSec = w.endMinutes * 60;
    if (currentSeconds >= startSec && currentSeconds < endSec) {
      return {
        active: true,
        label: w.label,
        coinMultiplier: 2,
        extraShopeeCrates: 2,
        countdownText: formatHms(endSec - currentSeconds),
        scheduleSummary: '12:00–13:30 & 18:30–21:00 WIB',
      };
    }
  }

  // Find next upcoming window today, or tomorrow's first window
  let bestDelta = Infinity;
  let nextLabel = GOLDEN_HOUR_WINDOWS[0].label;

  for (const w of GOLDEN_HOUR_WINDOWS) {
    const startSec = w.startMinutes * 60;
    let delta = startSec - currentSeconds;
    if (delta <= 0) delta += 86400;
    if (delta < bestDelta) {
      bestDelta = delta;
      nextLabel = w.label;
    }
  }

  return {
    active: false,
    label: nextLabel,
    coinMultiplier: 1,
    extraShopeeCrates: 0,
    countdownText: formatHms(bestDelta),
    scheduleSummary: '12:00–13:30 & 18:30–21:00 WIB',
  };
}
