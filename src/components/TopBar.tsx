import {
  Gamepad2,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActiveTab } from '../game/types';
import { PWAInstallButton } from './PWAControls';

interface TopBarProps {
  onSelectTab: (tab: ActiveTab) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenPlayStoreInfo: () => void;
}

export function TopBar({
  onSelectTab,
  soundEnabled,
  onToggleSound,
  onOpenPlayStoreInfo,
}: TopBarProps) {
  return (
    <header className="w-full bg-white border-b border-stone-200 shrink-0 pt-[env(safe-area-inset-top)]">
      <div className="px-3.5 h-13 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('play')}
          className="font-display text-base sm:text-lg font-extrabold tracking-tight text-stone-900 whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 rounded-lg"
        >
          GadgetAffiliate
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onOpenPlayStoreInfo}
            aria-label="Info Play Store, Intro & Kebijakan Privasi"
            title="Info Play Store & Kebijakan Privasi"
            className="min-h-[36px] min-w-[36px] rounded-xl bg-stone-100 hover:bg-stone-200 text-emerald-700 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara efek' : 'Nyalakan suara efek'}
            className="min-h-[36px] px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-orange-600" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-500" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Suara' : 'Mati'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  const navItems: Array<{
    id: ActiveTab;
    label: string;
    Icon: typeof Gamepad2;
  }> = [
    { id: 'play', label: 'Bermain', Icon: Gamepad2 },
    { id: 'album', label: 'Koleksi', Icon: ShoppingBag },
    { id: 'records', label: 'Juara Top 10', Icon: Trophy },
  ];

  return (
    <nav
      aria-label="Navigasi Aplikasi"
      className="w-full bg-white border-t border-stone-200 shrink-0 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-15">
        {navItems.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 ${
                isActive
                  ? 'text-orange-600'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-5 right-5 h-0.5 bg-orange-500 rounded-full"
                />
              )}
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
