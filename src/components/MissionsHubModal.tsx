import {
  CalendarCheck2,
  Check,
  CheckCircle2,
  Coins,
  Gift,
  Music,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { MUSIC_TRACKS, soundEngine } from '../game/audio';
import {
  CheckInStatus,
  DAILY_CHECKIN_REWARDS,
  DailyChallengeSpec,
} from '../game/retention';
import { MusicTrackId } from '../game/types';
import { GameHubModal } from './GameHubModal';

interface MissionsHubModalProps {
  open: boolean;
  onClose: () => void;
  checkInStatus: CheckInStatus;
  onClaimCheckIn: () => void;
  dailyChallenge: DailyChallengeSpec;
  dailyChallengeDone: boolean;
  currentMerges: number;
  currentCombo: number;
  currentScore: number;
  dailyGiftClicks: number;
  dailyMissionClaimed: boolean;
  coins: number;
  musicEnabled: boolean;
  activeTrackId: MusicTrackId;
  autoLevelMusic: boolean;
  onToggleMusic: () => void;
  onToggleAutoLevelMusic: () => void;
  onSelectTrack: (trackId: MusicTrackId) => void;
  onOpenCoinShop: () => void;
}

export function MissionsHubModal({
  open,
  onClose,
  checkInStatus,
  onClaimCheckIn,
  dailyChallenge,
  dailyChallengeDone,
  currentMerges,
  currentCombo,
  currentScore,
  dailyGiftClicks,
  dailyMissionClaimed,
  coins,
  musicEnabled,
  activeTrackId,
  autoLevelMusic,
  onToggleMusic,
  onToggleAutoLevelMusic,
  onSelectTrack,
  onOpenCoinShop,
}: MissionsHubModalProps) {
  const [tab, setTab] = useState<'missions' | 'checkin' | 'audio'>(() =>
    checkInStatus.canClaimToday ? 'checkin' : 'missions'
  );

  useEffect(() => {
    if (open && checkInStatus.canClaimToday) {
      setTab('checkin');
    }
  }, [open, checkInStatus.canClaimToday]);

  const rawChallengeVal =
    dailyChallenge.targetType === 'merges'
      ? currentMerges
      : dailyChallenge.targetType === 'combo'
        ? currentCombo
        : currentScore;
  const challengeVal = dailyChallengeDone
    ? dailyChallenge.targetValue
    : Math.min(dailyChallenge.targetValue, rawChallengeVal);
  const challengePct = Math.min(
    100,
    (challengeVal / Math.max(1, dailyChallenge.targetValue)) * 100
  );

  return (
    <GameHubModal
      open={open}
      onClose={onClose}
      title="Markas Misi & Hadiah"
      subtitle="Selesaikan target harian untuk panen Koin & Power-Up"
      accent="amber"
      icon={<Sparkles className="w-5 h-5 text-white" aria-hidden="true" />}
    >
      <div className="space-y-4">
        {/* Glossy Segmented Hub Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-amber-100/70 p-1 rounded-2xl border border-amber-200">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setTab('missions');
            }}
            className={`min-h-[38px] rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              tab === 'missions'
                ? 'arcade-btn arcade-btn-orange text-white'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            Misi Harian
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setTab('checkin');
            }}
            className={`relative min-h-[38px] rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              tab === 'checkin'
                ? 'arcade-btn arcade-btn-orange text-white'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            <span>Check-In</span>
            {checkInStatus.canClaimToday && (
              <span className="ml-1 inline-block w-2 h-2 rounded-full bg-rose-500 align-middle" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setTab('audio');
            }}
            className={`min-h-[38px] rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              tab === 'audio'
                ? 'arcade-btn arcade-btn-orange text-white'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            Musik &amp; Suara
          </button>
        </div>

        {tab === 'missions' && (
          <div className="space-y-3">
            {/* Tantangan Kilat Harian */}
            <div className="rounded-2xl bg-white border-2 border-amber-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-stone-900 inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>{dailyChallenge.title}</span>
                </p>
                <span className="text-xs font-extrabold text-amber-700 tabular-nums">
                  {challengeVal}/{dailyChallenge.targetValue}
                </span>
              </div>
              <p className="text-xs text-stone-600">{dailyChallenge.description}</p>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    dailyChallengeDone ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${challengePct}%` }}
                />
              </div>
              <p className="text-[11px] font-bold text-stone-700">
                {dailyChallengeDone ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Tuntas! +{dailyChallenge.rewardCoins} Koin &amp; +{dailyChallenge.rewardShakes} Guncang terklaim
                  </span>
                ) : (
                  `Hadiah: +${dailyChallenge.rewardCoins} Koin, +${dailyChallenge.rewardShakes} Guncang & +${dailyChallenge.rewardScore} Poin`
                )}
              </p>
            </div>

            {/* Misi Harian: Buka 3 Peti Shopee */}
            <div className="rounded-2xl bg-white border-2 border-orange-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-stone-900 inline-flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-orange-500 shrink-0" aria-hidden="true" />
                  <span>Misi Peti Harta Shopee</span>
                </p>
                <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                  {Math.min(3, dailyGiftClicks)}/3
                </span>
              </div>
              <p className="text-xs text-stone-600">
                Ketuk peti berkilau di toples dan buka halaman produk min. 3,5 detik.
              </p>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    dailyMissionClaimed ? 'bg-emerald-500' : 'bg-orange-500'
                  }`}
                  style={{ width: `${(Math.min(3, dailyGiftClicks) / 3) * 100}%` }}
                />
              </div>
              <p className="text-[11px] font-bold text-stone-700">
                {dailyMissionClaimed ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Selesai! +1 Bom &amp; +100 Poin terklaim
                  </span>
                ) : (
                  'Hadiah: +1 Bom Ledak Dekat & +100 Poin'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                onClose();
                onOpenCoinShop();
              }}
              className="arcade-btn arcade-btn-amber w-full min-h-[46px] rounded-2xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Coins className="w-4 h-4" aria-hidden="true" />
              <span>Buka Toko Koin ({coins.toLocaleString('id-ID')} Koin)</span>
            </button>
          </div>
        )}

        {tab === 'checkin' && (
          <div className="space-y-3">
            <p className="text-xs text-stone-600">
              Main berturut-turut sampai Hari ke-7 untuk hadiah puncak 2 Bom + 1 Kilat + 300 Poin!
            </p>
            <div className="grid grid-cols-4 gap-2">
              {DAILY_CHECKIN_REWARDS.map((item) => {
                const isClaimedPast = item.day <= checkInStatus.currentStreak;
                const isTodayTarget =
                  item.day === checkInStatus.nextDayIndex && checkInStatus.canClaimToday;
                const isDay7 = item.day === 7;

                return (
                  <div
                    key={item.day}
                    className={`${isDay7 ? 'col-span-2' : ''} rounded-2xl border-2 p-2.5 text-center flex flex-col items-center justify-center gap-1 ${
                      isClaimedPast
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : isTodayTarget
                          ? 'bg-amber-50 border-orange-500 text-stone-900 shadow-sm'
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
                    <span className="text-[10px] font-bold leading-tight">{item.label}</span>
                  </div>
                );
              })}
            </div>

            {checkInStatus.canClaimToday ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playNewDiscovery();
                  onClaimCheckIn();
                }}
                className="arcade-btn arcade-btn-orange w-full min-h-[48px] rounded-2xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarCheck2 className="w-5 h-5" aria-hidden="true" />
                <span>
                  Klaim Hari {checkInStatus.nextDayIndex}: {checkInStatus.todayReward.label}
                </span>
              </button>
            ) : (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-center text-xs font-bold text-emerald-800">
                Hadiah Hari ke-{checkInStatus.currentStreak} sudah diklaim! Kembali lagi besok.
              </div>
            )}
          </div>
        )}

        {tab === 'audio' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-stone-200 p-3">
              <div className="inline-flex items-center gap-2">
                <Music className="w-4 h-4 text-orange-500" aria-hidden="true" />
                <span className="text-xs font-extrabold text-stone-900">Musik Latar Game</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleMusic();
                }}
                className={`arcade-btn min-h-[36px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                  musicEnabled ? 'arcade-btn-emerald' : 'arcade-btn-stone'
                }`}
              >
                {musicEnabled ? 'Aktif' : 'Mati'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-stone-200 p-3">
              <div>
                <p className="text-xs font-extrabold text-stone-900">Musik Ikut Level</p>
                <p className="text-[11px] text-stone-500">
                  Tempo otomatis naik saat gadget berevolusi
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleAutoLevelMusic}
                className={`arcade-btn min-h-[36px] px-3 rounded-xl text-xs font-extrabold cursor-pointer ${
                  autoLevelMusic ? 'arcade-btn-sky' : 'arcade-btn-stone'
                }`}
              >
                {autoLevelMusic ? 'Otomatis' : 'Tetap'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {MUSIC_TRACKS.map((track) => {
                const selected = activeTrackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onSelectTrack(track.id);
                    }}
                    className={`arcade-btn min-h-[44px] px-3 py-2 rounded-xl text-left text-xs font-extrabold cursor-pointer ${
                      selected ? 'arcade-btn-orange' : 'arcade-btn-stone'
                    }`}
                  >
                    <p className="truncate">{track.title}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </GameHubModal>
  );
}
