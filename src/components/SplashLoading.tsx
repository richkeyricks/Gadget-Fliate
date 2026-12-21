import { Film, Play, Sparkles, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../game/audio';
import { CreatorCredit } from './CreatorCredit';
import { FruitAvatar } from './FruitAvatar';
import { GadgetFliateWordmark } from './GadgetFliateWordmark';

interface SplashLoadingProps {
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  'Menyalakan gemerlap lampu kota...',
  'Drone ceria mengirim gadget lucu...',
  'Menyiapkan toples ajaib & kado...',
  'Semua siap! Ayo bermain!',
];

export function SplashLoading({ onComplete }: SplashLoadingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const finishTimerRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [captionIndex, setCaptionIndex] = useState(0);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    onCompleteRef.current();
  };

  // Smooth cinematic loading progress (~3.2s total) — never resets on parent re-renders
  useEffect(() => {
    const start = performance.now();
    const duration = 3200;
    let rafId = 0;

    const tick = (now: number) => {
      if (completedRef.current) return;
      const ratio = Math.min(1, (now - start) / duration);
      // Ease out slightly so 0->100 feels lively
      const eased = Math.round(Math.pow(ratio, 0.88) * 100);
      setProgress(eased);

      if (eased < 30) setCaptionIndex(0);
      else if (eased < 62) setCaptionIndex(1);
      else if (eased < 92) setCaptionIndex(2);
      else setCaptionIndex(3);

      if (ratio >= 1) {
        finishTimerRef.current = window.setTimeout(finishOnce, 220);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
    };
  }, []);

  // Cinematic Parallax Cityscape & Shooting Stars Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = 440;
    const H = 820;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 97) % W) + Math.random() * 14,
      y: ((i * 53) % (H * 0.56)) + 16,
      r: 0.9 + (i % 3) * 0.75,
      twinkleSpeed: 1.5 + (i % 4) * 0.8,
      phase: i * 0.7,
    }));

    const backTowers = [
      { x: 0, w: 58, h: 220 },
      { x: 54, w: 66, h: 270 },
      { x: 116, w: 48, h: 195 },
      { x: 162, w: 72, h: 310 },
      { x: 230, w: 54, h: 250 },
      { x: 280, w: 68, h: 295 },
      { x: 344, w: 58, h: 230 },
      { x: 398, w: 64, h: 265 },
    ];

    const frontBuildings = [
      { x: 0, w: 64, h: 155, accent: '#38BDF8' },
      { x: 60, w: 78, h: 190, accent: '#FB923C' },
      { x: 134, w: 62, h: 145, accent: '#FACC15' },
      { x: 192, w: 86, h: 215, accent: '#F472B6' },
      { x: 274, w: 70, h: 168, accent: '#34D399' },
      { x: 340, w: 66, h: 195, accent: '#38BDF8' },
      { x: 402, w: 66, h: 160, accent: '#FB923C' },
    ];

    const drones = [
      { speed: 58, y: 210, offset: 0, color: '#38BDF8' },
      { speed: 44, y: 290, offset: 180, color: '#FACC15' },
      { speed: 68, y: 350, offset: 320, color: '#FB7185' },
    ];

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) / 1000;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Cinematic Twilight-to-Dawn Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0F172A');
      sky.addColorStop(0.38, '#1E1B4B');
      sky.addColorStop(0.68, '#7C2D12');
      sky.addColorStop(0.88, '#EA580C');
      sky.addColorStop(1, '#F59E0B');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Glowing Sun/Moon Horizon Orb rising subtly
      const sunY = H * 0.66 - Math.min(45, t * 11);
      const sunGlow = ctx.createRadialGradient(W * 0.5, sunY, 12, W * 0.5, sunY, 210);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      sunGlow.addColorStop(0.35, 'rgba(251, 146, 60, 0.45)');
      sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(W * 0.5, sunY, 210, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling Stars
      for (const s of stars) {
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.twinkleSpeed + s.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting Comet across the sky every ~2s
      const cometCycle = t % 2.1;
      if (cometCycle < 0.85) {
        const cx = W * 0.1 + cometCycle * 460;
        const cy = 90 + cometCycle * 130;
        const tail = ctx.createLinearGradient(cx - 80, cy - 24, cx, cy);
        tail.addColorStop(0, 'rgba(255,255,255,0)');
        tail.addColorStop(1, 'rgba(254, 240, 138, 0.95)');
        ctx.strokeStyle = tail;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 80, cy - 24);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }

      // Parallax Back Skyline (distant indigo towers + Monas-like spire)
      const backDrift = (t * 8) % W;
      for (let pass = 0; pass < 2; pass++) {
        const ox = -backDrift + pass * W;
        ctx.fillStyle = 'rgba(30, 27, 75, 0.78)';
        for (const b of backTowers) {
          ctx.fillRect(ox + b.x, H - b.h - 40, b.w, b.h + 40);
          // Spire tip on tallest building
          if (b.h > 290) {
            ctx.fillRect(ox + b.x + b.w * 0.46, H - b.h - 78, 5, 38);
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.arc(ox + b.x + b.w * 0.46 + 2.5, H - b.h - 80, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(30, 27, 75, 0.78)';
          }
        }
      }

      // Parallax Front Neon City Skyline
      const frontDrift = (t * 18) % W;
      for (let pass = 0; pass < 2; pass++) {
        const ox = -frontDrift + pass * W;
        for (const fb of frontBuildings) {
          const bx = ox + fb.x;
          const by = H - fb.h;
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(bx, by, fb.w, fb.h);

          // Neon roof trim
          ctx.fillStyle = fb.accent;
          ctx.fillRect(bx + 4, by, fb.w - 8, 3);

          // Glowing lit windows
          const cols = Math.floor((fb.w - 14) / 14);
          const rows = Math.floor((fb.h - 24) / 18);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const lit = ((r * 7 + c * 13 + Math.floor(t * 0.6)) % 5) !== 0;
              if (!lit) continue;
              ctx.fillStyle = (r + c) % 3 === 0 ? fb.accent : 'rgba(254, 240, 138, 0.78)';
              ctx.fillRect(bx + 9 + c * 14, by + 14 + r * 18, 7, 9);
            }
          }
        }
      }

      // Flying Neon Light Trails / Delivery Drones across the city
      for (const d of drones) {
        const dx = ((t * d.speed + d.offset) % (W + 120)) - 60;
        const dy = d.y + Math.sin(t * 2.5 + d.offset) * 10;
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(dx - 34, dy);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Elevated City Highway Light Ribbon at bottom
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, H - 36, W, 36);
      const carX = (t * 160) % (W + 80) - 40;
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(carX, H - 22, 18, 4);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(W - carX, H - 14, 18, 4);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      role="dialog"
      aria-label="Intro Animasi Kota dan Loading Game"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950 sm:p-4"
    >
      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-[calc(100dvh-2rem)] sm:max-h-[860px] sm:rounded-[34px] sm:border-[6px] sm:border-stone-800 overflow-hidden bg-slate-950 flex flex-col justify-between shadow-2xl">
        {/* Live Parallax City Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Cinema Letterbox Top Bar */}
        <div className="relative z-10 bg-black/75 px-4 py-2.5 flex items-center justify-between border-b border-white/10">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 tracking-wide uppercase">
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>KOTA DIGITAL · INTRO</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playButton();
              finishOnce();
            }}
            className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer transition-colors"
          >
            Lewati →
          </button>
        </div>

        {/* Center Hero Reveal */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
          {/* Rotating Golden Sunburst Behind Mascots */}
          <div className="relative flex items-center justify-center mb-5">
            <div
              aria-hidden="true"
              className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-amber-400/35 via-orange-400/20 to-sky-400/30 blur-md animate-spin-slow"
            />
            <div className="relative flex items-end justify-center -space-x-3">
              <div className="animate-hero-bounce" style={{ animationDelay: '0s' }}>
                <FruitAvatar tierLevel={1} size={58} happy />
              </div>
              <div className="animate-hero-bounce" style={{ animationDelay: '0.2s' }}>
                <FruitAvatar tierLevel={4} size={76} happy />
              </div>
              <div className="animate-hero-bounce" style={{ animationDelay: '0.4s' }}>
                <FruitAvatar tierLevel={9} size={64} happy />
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold mb-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ARCADE GADGET &amp; ETALASE JUARA</span>
          </div>

          <h1 className="mt-0.5">
            <GadgetFliateWordmark variant="splash" />
          </h1>
          <p className="mt-1.5 text-xs font-medium text-amber-100/95 max-w-[290px]">
            Gabungkan gadget favoritmu, nikmati alunan musik santai, rebut Top 10 &amp; promosikan link afiliasi Shopee-mu!
          </p>
        </div>

        {/* Bottom Kid-Friendly Rainbow Loading Bar + Cinema Bar */}
        <div className="relative z-10 bg-black/75 border-t border-white/10 px-5 pt-4 pb-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-amber-200 inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" aria-hidden="true" />
              <span>{LOADING_MESSAGES[captionIndex]}</span>
            </span>
            <span className="font-display text-white tabular-nums">{progress}%</span>
          </div>

          <div className="w-full h-4 rounded-full bg-white/15 p-0.5 overflow-hidden border border-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500 transition-all duration-100 relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 w-10 bg-white/40 blur-[2px] animate-shimmer-sweep"
              />
            </div>
          </div>

          {progress >= 95 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playButton();
                finishOnce();
              }}
              className="w-full min-h-[44px] rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-display text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer animate-pop-bounce"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>MASUK KE GAME!</span>
            </button>
          )}

          <CreatorCredit variant="splash" />
        </div>
      </div>
    </div>
  );
}
