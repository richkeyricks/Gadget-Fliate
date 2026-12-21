import { Download, Film, ShieldCheck, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../game/audio';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { CreatorCredit } from './CreatorCredit';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playButton();
          void install();
        }}
        className="min-h-[36px] px-2.5 py-1 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Pasang</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            setShowIOSGuide(true);
          }}
          className="min-h-[36px] px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pasang</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/55 p-4">
            <div className="w-full max-w-[360px] rounded-3xl bg-white p-5 shadow-xl space-y-3">
              <h3 className="font-display text-lg font-extrabold text-stone-900">
                Pasang di iPhone / iPad
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                <br />
                2. Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama</strong> (Add to Home Screen).
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-stone-100 hover:bg-stone-200 text-sm font-bold text-stone-800 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="shrink-0 mx-2.5 mt-1.5 rounded-xl bg-amber-500 px-3 py-1 text-[11px] font-bold text-white flex items-center justify-center gap-2 shadow-xs">
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Mode Offline Aktif — Game tetap bisa dimainkan!</span>
    </div>
  );
}

interface PlayStoreInfoModalProps {
  open: boolean;
  onClose: () => void;
  onReplayIntro: () => void;
}

export function PlayStoreInfoModal({
  open,
  onClose,
  onReplayIntro,
}: PlayStoreInfoModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] max-h-[86dvh] overflow-y-auto rounded-3xl bg-white p-5 shadow-xl space-y-4 animate-pop-bounce">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-extrabold text-stone-900">
              Info Aplikasi &amp; Play Store
            </h2>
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

        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onClose();
            onReplayIntro();
          }}
          className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Film className="w-4 h-4" aria-hidden="true" />
          <span>Putar Ulang Intro Kota Sinematik</span>
        </button>

        <CreatorCredit variant="card" />

        {/* Privacy Policy & Affiliate Disclosure */}
        <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-2">
          <h3 className="font-display text-sm font-bold text-stone-900">
            Kebijakan Privasi &amp; Keterbukaan Afiliasi
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            <strong>1. Data Lokal:</strong> Skor, level (1–1.000), koleksi gadget, dan catatan check-in harian disimpan lokal di perangkat Anda agar tetap berjalan offline.
          </p>
          <p className="text-xs text-stone-600 leading-relaxed">
            <strong>2. Akun Google &amp; Papan Top 10:</strong> Login Google bersifat opsional untuk mencatat skor di papan juara bulanan serta memajang profil, lencana, dan link etalase toko peserta Top 10.
          </p>
          <p className="text-xs text-stone-600 leading-relaxed">
            <strong>3. Tautan Afiliasi Shopee (Win-Win):</strong> Peti Harta dan Etalase Juara memuat tautan produk Shopee milik pengelola dan pemenang Top 10. Pengunjung mendapat koin/power-up bonus tanpa paksaan pembelian, dan pemilik link dapat memperoleh komisi afiliasi resmi tanpa biaya tambahan bagi pembeli.
          </p>
        </div>

        {/* Play Store Packaging Checklist */}
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
          <h3 className="font-display text-sm font-bold text-stone-900 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-orange-600" aria-hidden="true" />
            <span>Langkah Rilis ke Google Play Store</span>
          </h3>
          <ol className="text-xs text-stone-700 space-y-1.5 list-decimal pl-4 leading-relaxed">
            <li>
              <strong>Status PWA Siap:</strong> Ikon 192px, 512px, maskable icon, mode offline (Service Worker), dan tampilan HP potret sudah terpasang.
            </li>
            <li>
              <strong>Publish URL Aplikasi:</strong> Gunakan URL produksi (Shared App URL atau domain sendiri).
            </li>
            <li>
              <strong>Bungkus Jadi .AAB:</strong> Buka <strong>PWABuilder.com</strong> atau gunakan <strong>Bubblewrap (TWA)</strong>, masukkan URL aplikasi untuk menghasilkan Android App Bundle (<code>.aab</code>) + <code>assetlinks.json</code>.
            </li>
            <li>
              <strong>Upload ke Google Play Console:</strong> Unggah file <code>.aab</code>, gunakan tautan Kebijakan Privasi aplikasi ini, lalu kirim untuk review Google Play.
            </li>
          </ol>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-bold cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
