import { Gift, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../game/audio';
import { LUCKY_SPIN_SLICES, LuckySpinSlice } from '../game/retention';

interface LuckySpinModalProps {
  open: boolean;
  onClose: () => void;
  onClaimPrize: (prize: LuckySpinSlice) => void;
}

export function LuckySpinModal({
  open,
  onClose,
  onClaimPrize,
}: LuckySpinModalProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [wonSlice, setWonSlice] = useState<LuckySpinSlice | null>(null);

  if (!open) return null;

  const sliceAngle = 360 / LUCKY_SPIN_SLICES.length; // 60 deg each

  const handleSpin = () => {
    if (spinning || wonSlice) return;
    soundEngine.unlock();
    soundEngine.playButton();
    setSpinning(true);

    const chosenIdx = Math.floor(Math.random() * LUCKY_SPIN_SLICES.length);
    const chosen = LUCKY_SPIN_SLICES[chosenIdx];
    // Center of slice `chosenIdx` starts at `chosenIdx * 60 + 30` clockwise from top.
    // To align that slice under the top pointer (0 deg), rotate to 360 - centerAngle + extra full spins.
    const centerAngle = chosenIdx * sliceAngle + sliceAngle / 2;
    const extraTurns = 360 * 5;
    const jitter = Math.floor(Math.random() * 24) - 12;
    const targetDeg = rotationDeg + extraTurns + (360 - centerAngle) + jitter;

    setRotationDeg(targetDeg);

    window.setTimeout(() => {
      setSpinning(false);
      setWonSlice(chosen);
      soundEngine.playNewDiscovery();
      onClaimPrize(chosen);
    }, 2800);
  };

  const gradientStops = LUCKY_SPIN_SLICES.map((s, idx) => {
    const start = idx * sliceAngle;
    const end = (idx + 1) * sliceAngle;
    return `${s.color} ${start}deg ${end}deg`;
  }).join(', ');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="w-full max-w-[360px] max-h-[90dvh] overflow-y-auto rounded-[28px] arcade-panel p-5 shadow-2xl text-center space-y-4 animate-pop-bounce">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-100 border border-orange-300 text-[11px] font-black text-orange-700">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RODA KEBERUNTUNGAN</span>
          </span>
          {!spinning && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="arcade-btn arcade-btn-stone w-9 h-9 flex items-center justify-center text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <h2 className="font-display text-xl font-black text-stone-900">
          {wonSlice ? 'Selamat! Kamu Dapat:' : 'Putar Roda Gratis!'}
        </h2>

        {/* Wheel + Top Pointer */}
        <div className="relative w-52 h-52 mx-auto flex items-center justify-center">
          {/* Pointer Triangle */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-stone-900 drop-shadow-sm"
          />

          {/* Spinning Conic Wheel */}
          <div
            className="w-48 h-48 rounded-full border-[6px] border-stone-900 shadow-lg relative overflow-hidden"
            style={{
              background: `conic-gradient(${gradientStops})`,
              transform: `rotate(${rotationDeg}deg)`,
              transition: 'transform 2.75s cubic-bezier(0.15, 0.85, 0.2, 1)',
            }}
          >
            {LUCKY_SPIN_SLICES.map((slice, idx) => {
              const angle = idx * sliceAngle + sliceAngle / 2;
              return (
                <div
                  key={slice.id}
                  className="absolute inset-0 flex justify-center pt-3.5 pointer-events-none"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span
                    className="text-[10px] font-extrabold leading-tight max-w-[52px] text-center drop-shadow-xs"
                    style={{ color: slice.textColor }}
                  >
                    {slice.shortLabel}
                  </span>
                </div>
              );
            })}

            {/* Center Cap */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white border-4 border-stone-900 flex items-center justify-center shadow-sm">
              <Gift className="w-5 h-5 text-orange-500" aria-hidden="true" />
            </div>
          </div>
        </div>

        {wonSlice ? (
          <div className="space-y-3 animate-pop-bounce">
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-3">
              <p className="font-display text-lg font-black text-orange-600">
                {wonSlice.label}
              </p>
              <p className="text-[11px] font-bold text-stone-600 mt-0.5">
                {wonSlice.score > 0
                  ? 'Poin langsung ditambahkan ke skor akhirmu!'
                  : 'Power-up siap dipakai saat ronde berikutnya dimulai!'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="arcade-btn arcade-btn-emerald w-full min-h-[46px] font-display font-black text-sm"
            >
              Mantap! Lanjutkan
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="arcade-btn arcade-btn-orange w-full min-h-[48px] font-display text-base font-black disabled:opacity-60"
          >
            {spinning ? 'Sedang Berputar...' : 'PUTAR SEKARANG!'}
          </button>
        )}
      </div>
    </div>
  );
}
