import { X } from 'lucide-react';
import React from 'react';
import { soundEngine } from '../game/audio';

interface GameHubModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  accent?: 'orange' | 'sky' | 'emerald' | 'amber' | 'purple';
  icon?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

const HEADER_GRADIENTS: Record<NonNullable<GameHubModalProps['accent']>, string> = {
  orange: 'from-orange-500 to-amber-500 border-orange-700',
  sky: 'from-sky-500 to-blue-600 border-sky-800',
  emerald: 'from-emerald-500 to-teal-600 border-emerald-800',
  amber: 'from-amber-400 to-orange-500 border-amber-700',
  purple: 'from-violet-500 to-indigo-600 border-indigo-800',
};

export function GameHubModal({
  open,
  title,
  subtitle,
  accent = 'orange',
  icon,
  onClose,
  children,
}: GameHubModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-[420px] max-h-[88dvh] rounded-[28px] bg-[#FFFDF7] border-[3px] border-amber-400 shadow-2xl flex flex-col overflow-hidden animate-pop-bounce">
        {/* Glossy 3D Arcade Modal Header */}
        <div
          className={`bg-gradient-to-r ${HEADER_GRADIENTS[accent]} border-b-4 px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <div className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-base font-extrabold leading-tight truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[11px] font-semibold text-white/90 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              onClose();
            }}
            aria-label={`Tutup ${title}`}
            className="arcade-btn arcade-btn-stone w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-stone-800" aria-hidden="true" />
          </button>
        </div>

        {/* Internal Scrollable Body (keeps outer screen 100% locked!) */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-4">
          {children}
        </div>
      </div>
    </div>
  );
}
