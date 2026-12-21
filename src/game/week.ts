// Monthly key (YYYY-MM in WIB UTC+7), ISO week key (for backward shop restore), and daily date key helpers

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function toWibDate(date: Date): Date {
  return new Date(date.getTime() + WIB_OFFSET_MS);
}

export function getWibMonthKey(date: Date = new Date()): string {
  const wib = toWibDate(date);
  const y = wib.getUTCFullYear();
  const m = String(wib.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getPreviousWibMonthKey(date: Date = new Date()): string {
  const wib = toWibDate(date);
  let y = wib.getUTCFullYear();
  let m = wib.getUTCMonth(); // 0..11, so previous month (1-based) is m
  if (m === 0) {
    y -= 1;
    m = 12;
  }
  return `${y}-${String(m).padStart(2, '0')}`;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatMonthLabel(monthKey: string): string {
  const match = /^([0-9]{4})-(0[1-9]|1[0-2])$/.exec(monthKey);
  if (!match) return monthKey;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  return `${MONTH_NAMES_ID[monthIdx] || match[2]} ${year}`;
}

export function getWibWeekKey(date: Date = new Date()): string {
  const wib = toWibDate(date);
  const utc = new Date(
    Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWibDateKey(date: Date = new Date()): string {
  const wib = toWibDate(date);
  const y = wib.getUTCFullYear();
  const m = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const d = String(wib.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayWibDateKey(date: Date = new Date()): string {
  return getWibDateKey(new Date(date.getTime() - 24 * 60 * 60 * 1000));
}
