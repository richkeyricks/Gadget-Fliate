import { CalendarCheck2, Check, Gift, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CheckInStatus, DAILY_CHECKIN_REWARDS } from '../game/retention';

interface DailyCheckInModalProps {
  open: boolean;
  status: CheckInStatus;
  onClaim: () => void;
  onClose: () => void;
}

export function DailyCheckInModal({
  open,
  status,
  onClaim,
  onClose,
}: DailyCheckInModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] rounded-3xl bg-white p-5 shadow-2xl space-y-4 animate-pop-bounce">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600">
            <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
            <span>CHECK-IN HARIAN 7 HARI</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 className="font-display text-xl font-extrabold text-stone-900">
            Hadiah Login Harianmu!
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Main berturut-turut hingga Hari ke-7 untuk hadiah puncak 2 Bom + 1 Kilat + 300 Poin!
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {DAILY_CHECKIN_REWARDS.map((item) => {
            const isClaimedPast = status.canClaimToday
              ? item.day <= status.currentStreak
              : item.day <= status.currentStreak;
            const isTodayTarget = item.day === status.nextDayIndex && status.canClaimToday;
            const isDay7 = item.day === 7;

            return (
              <div
                key={item.day}
                className={`${isDay7 ? 'col-span-2' : ''} rounded-2xl border p-2.5 text-center flex flex-col items-center justify-center gap-1 ${
                  isClaimedPast
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : isTodayTarget
                      ? 'bg-amber-50 border-orange-400 text-stone-900 ring-2 ring-orange-300'
                      : 'bg-stone-50 border-stone-200 text-stone-500'
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase">
                  Hari {item.day}
                </span>
                {isClaimedPast ? (
                  <Check className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Gift
                    className={`w-5 h-5 ${
                      isTodayTarget ? 'text-orange-500 animate-bounce' : 'text-stone-400'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="text-[10px] font-bold leading-tight">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {status.canClaimToday ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playNewDiscovery();
              onClaim();
            }}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-display text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Klaim Hari {status.nextDayIndex}: {status.todayReward.label}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm cursor-pointer"
          >
            Sudah Diklaim Hari Ini · Kembali Besok!
          </button>
        )}
      </div>
    </div>
  );
}
