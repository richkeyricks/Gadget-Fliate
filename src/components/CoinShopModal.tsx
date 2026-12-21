import { Bomb, Check, Coins, Crown, Paintbrush, RefreshCw, Share2, Sparkles, Ticket, Zap } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../game/audio';
import { JAR_SKINS, POWERUP_SHOP_COSTS } from '../game/retention';
import { JarSkinId } from '../game/types';
import { GameHubModal } from './GameHubModal';

interface CoinShopModalProps {
  open: boolean;
  coins: number;
  grandBonusTickets: number;
  spotlightExpiresAt: number;
  unlockedSkins: JarSkinId[];
  selectedSkin: JarSkinId;
  referralCode: string;
  onBuyPowerup: (kind: 'bomb' | 'zap' | 'shake') => boolean;
  onBuy3DTicket: () => boolean;
  onBuySpotlight: () => boolean;
  onSelectOrBuySkin: (skinId: JarSkinId) => boolean;
  onClose: () => void;
}

export function CoinShopModal({
  open,
  coins,
  grandBonusTickets,
  spotlightExpiresAt,
  unlockedSkins,
  selectedSkin,
  referralCode,
  onBuyPowerup,
  onBuy3DTicket,
  onBuySpotlight,
  onSelectOrBuySkin,
  onClose,
}: CoinShopModalProps) {
  const isSpotlightActive = spotlightExpiresAt > Date.now();
  const spotlightDaysLeft = isSpotlightActive
    ? Math.max(1, Math.ceil((spotlightExpiresAt - Date.now()) / (24 * 60 * 60 * 1000)))
    : 0;
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?ref=${encodeURIComponent(referralCode)}`
      : '';
  const whatsappInviteHref = `https://wa.me/?text=${encodeURIComponent(
    `Main GadgetAffiliate bareng yuk! Gabung gadget, raih VIP Pembeli & kejar Top 10 buat pasang link Shopee-mu. Pakai link undanganku ini buat bonus +2 Bom, +1 Guncang & +150 Poin awal: ${inviteUrl}`
  )}`;

  const handleBuy = (kind: 'bomb' | 'zap' | 'shake', label: string) => {
    soundEngine.playButton();
    const ok = onBuyPowerup(kind);
    if (ok) {
      soundEngine.playNewDiscovery();
      setNotice(`${label} siap dipakai di ronde ini / berikutnya!`);
    } else {
      setNotice('Koin belum cukup — gabungkan gadget untuk panen Koin!');
    }
  };

  return (
    <GameHubModal
      open={open}
      onClose={onClose}
      title="Toko Koin & Skin Toples"
      subtitle="Beli bekal power-up atau pasang bingkai kaca keren"
      accent="sky"
      icon={<Coins className="w-5 h-5 text-white" aria-hidden="true" />}
    >
      <div className="space-y-4">
        {/* Balance Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 border-b-4 border-orange-700 px-4 py-3 text-white flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[11px] font-extrabold text-amber-50 uppercase tracking-wide">
              Dompet Koin Gadget
            </p>
            <p className="font-display text-2xl font-extrabold tabular-nums">
              {coins.toLocaleString('id-ID')} Koin
            </p>
          </div>
          <Sparkles className="w-7 h-7 text-amber-100" aria-hidden="true" />
        </div>

        {notice && (
          <p className="rounded-xl bg-amber-50 border-2 border-amber-300 px-3 py-2 text-xs font-bold text-amber-900">
            {notice}
          </p>
        )}

        {/* Power-ups */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-stone-800">
            Beli Bekal Power-Up
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleBuy('shake', '+1 Guncang Toples')}
              className="arcade-btn arcade-btn-emerald p-2.5 rounded-2xl flex flex-col items-center text-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-white" aria-hidden="true" />
              <span className="text-[11px] font-extrabold">+1 Guncang</span>
              <span className="text-[10px] font-extrabold text-emerald-50 tabular-nums">
                {POWERUP_SHOP_COSTS.shake} Koin
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleBuy('bomb', '+1 Bom Ledak')}
              className="arcade-btn arcade-btn-orange p-2.5 rounded-2xl flex flex-col items-center text-center gap-1 cursor-pointer"
            >
              <Bomb className="w-4 h-4 text-white" aria-hidden="true" />
              <span className="text-[11px] font-extrabold">+1 Bom</span>
              <span className="text-[10px] font-extrabold text-orange-50 tabular-nums">
                {POWERUP_SHOP_COSTS.bomb} Koin
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleBuy('zap', '+1 Gabung Kilat')}
              className="arcade-btn arcade-btn-sky p-2.5 rounded-2xl flex flex-col items-center text-center gap-1 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-white" aria-hidden="true" />
              <span className="text-[11px] font-extrabold">+1 Kilat</span>
              <span className="text-[10px] font-extrabold text-sky-50 tabular-nums">
                {POWERUP_SHOP_COSTS.zap} Koin
              </span>
            </button>
          </div>
        </div>

        {/* Special 3D Ticket & Golden Spotlight Frame */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-stone-800 inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Tiket Kota 3D &amp; Spotlight Emas</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                const ok = onBuy3DTicket();
                if (ok) {
                  soundEngine.playNewDiscovery();
                  setNotice('+1 Tiket Kota 3D berhasil dibeli! Siap terjun ke Hangar 3D.');
                } else {
                  setNotice(`Butuh ${POWERUP_SHOP_COSTS.ticket3d} Koin untuk membeli 1 Tiket Kota 3D.`);
                }
              }}
              className="arcade-btn arcade-btn-sky p-3 rounded-2xl flex flex-col items-center text-center gap-1 cursor-pointer"
            >
              <Ticket className="w-5 h-5 text-white" aria-hidden="true" />
              <span className="text-[11px] font-extrabold">+1 Tiket Kota 3D</span>
              <span className="text-[10px] font-bold text-sky-50 tabular-nums">
                {POWERUP_SHOP_COSTS.ticket3d} Koin · Punya {grandBonusTickets}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                const ok = onBuySpotlight();
                if (ok) {
                  soundEngine.playVipUnlock();
                  setNotice('Bingkai Spotlight Emas aktif 7 hari! Namamu bersinar di Top 10 & Papan Reklame 3D.');
                } else {
                  setNotice(`Butuh ${POWERUP_SHOP_COSTS.spotlight} Koin untuk mengaktifkan Spotlight Emas.`);
                }
              }}
              className="arcade-btn arcade-btn-amber p-3 rounded-2xl flex flex-col items-center text-center gap-1 cursor-pointer"
            >
              <Crown className="w-5 h-5 text-white" aria-hidden="true" />
              <span className="text-[11px] font-extrabold">Spotlight Emas</span>
              <span className="text-[10px] font-bold text-amber-50 tabular-nums">
                {isSpotlightActive
                  ? `Aktif (${spotlightDaysLeft}h) · +7h ${POWERUP_SHOP_COSTS.spotlight}`
                  : `${POWERUP_SHOP_COSTS.spotlight} Koin · 7 Hari`}
              </span>
            </button>
          </div>
          <p className="text-[10px] font-semibold text-stone-500 leading-relaxed">
            Spotlight Emas memberi bingkai emas menyala pada namamu di <strong>Top 10, Liga Pemula, Etalase</strong> &amp; <strong>Papan Reklame Kota 3D</strong>!
          </p>
        </div>

        {/* Jar Skins */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-stone-800 inline-flex items-center gap-1.5">
            <Paintbrush className="w-3.5 h-3.5 text-purple-600" aria-hidden="true" />
            <span>Pilih Skin Bingkai Toples</span>
          </p>
          <div className="grid grid-cols-1 gap-2">
            {JAR_SKINS.map((skin) => {
              const unlocked = unlockedSkins.includes(skin.id);
              const active = selectedSkin === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playButton();
                    const ok = onSelectOrBuySkin(skin.id);
                    if (ok) {
                      soundEngine.playNewDiscovery();
                      setNotice(`Skin "${skin.name}" dipasang!`);
                    } else {
                      setNotice(`Butuh ${skin.cost} Koin untuk membuka ${skin.name}.`);
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    active
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-white hover:bg-stone-50 border-stone-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl border-[3px] shrink-0 shadow-xs"
                      style={{
                        backgroundColor: skin.wallFill,
                        borderColor: skin.rimStroke,
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-stone-900 truncate">
                        {skin.name}
                      </p>
                      <p className="text-[11px] text-stone-500 truncate">
                        {skin.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`arcade-btn px-2.5 py-1 rounded-xl text-[10px] font-extrabold shrink-0 ${
                      active
                        ? 'arcade-btn-emerald'
                        : unlocked
                          ? 'arcade-btn-stone'
                          : 'arcade-btn-amber'
                    }`}
                  >
                    {active ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Dipakai
                      </span>
                    ) : unlocked ? (
                      'Pasang'
                    ) : (
                      `${skin.cost} Koin`
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Invite Friend Referral Card */}
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-emerald-950">
              Undang Teman Main Bareng
            </p>
            <span className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300 text-[10px] font-extrabold text-emerald-800 tabular-nums">
              {referralCode}
            </span>
          </div>
          <p className="text-[11px] text-emerald-900 leading-relaxed">
            Teman yang masuk lewat link undanganmu langsung dapat paket starter{' '}
            <strong>+2 Bom, +1 Guncang &amp; +150 Poin</strong>!
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                if (navigator.clipboard && inviteUrl) {
                  void navigator.clipboard.writeText(inviteUrl);
                  setCopiedRef(true);
                  window.setTimeout(() => setCopiedRef(false), 1800);
                }
              }}
              className="arcade-btn arcade-btn-stone min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer"
            >
              {copiedRef ? 'Link Tersalin!' : 'Salin Link'}
            </button>
            <a
              href={whatsappInviteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="arcade-btn arcade-btn-emerald min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kirim WA</span>
            </a>
          </div>
        </div>
      </div>
    </GameHubModal>
  );
}
