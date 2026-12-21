import { Code2, ExternalLink, Sparkles } from 'lucide-react';

export const CREATOR_URL = 'https://www.richkeyrick.com';

interface CreatorCreditProps {
  variant?: 'lobby' | 'splash' | 'card' | 'compact';
}

export function CreatorCredit({ variant = 'lobby' }: CreatorCreditProps) {
  if (variant === 'splash') {
    return (
      <div className="pt-1 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[10px] text-stone-300 text-center">
        <span className="font-semibold">© By Richkeyrick</span>
        <span aria-hidden="true" className="text-white/35">·</span>
        <a
          href={CREATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 inline-flex items-center gap-0.5"
        >
          <span>www.Richkeyrick.com</span>
          <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
        </a>
        <span aria-hidden="true" className="text-white/35">·</span>
        <a
          href={CREATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-sky-300 hover:text-sky-200"
        >
          Jasa Aplikasi &amp; Game Custom
        </a>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="pt-2.5 mt-2 border-t border-stone-200/80 text-center space-y-0.5">
        <p className="text-[10px] font-bold text-stone-600">
          © By Richkeyrick{' '}
          <a
            href={CREATOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-700 hover:text-orange-600 underline underline-offset-2"
          >
            (www.Richkeyrick.com)
          </a>
        </p>
        <a
          href={CREATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] font-extrabold text-orange-600 hover:text-orange-700 hover:underline"
        >
          <span>Ingin buat aplikasi atau game custom? Hubungi Richkeyrick</span>
          <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-amber-400/50 p-4 text-white shadow-md space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Karya &amp; Hak Cipta</span>
            </p>
            <h3 className="mt-0.5 font-display text-base font-extrabold text-white">
              By Richkeyrick
            </h3>
            <a
              href={CREATOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-sky-300 hover:text-sky-200 underline underline-offset-2 inline-flex items-center gap-1"
            >
              <span>www.Richkeyrick.com</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
          <span className="text-[10px] font-bold text-amber-200/90 tabular-nums">
            © {new Date().getFullYear()}
          </span>
        </div>

        <p className="text-xs text-slate-200 leading-relaxed">
          Ingin membuat aplikasi atau game custom yang seru, modern, dan siap rilis seperti ini?
        </p>

        <a
          href={CREATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="arcade-btn arcade-btn-amber w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-900 shrink-0" aria-hidden="true" />
          <span>Hubungi Richkeyrick</span>
          <ExternalLink className="w-3.5 h-3.5 text-amber-900 shrink-0" aria-hidden="true" />
        </a>
      </div>
    );
  }

  // Default: 'lobby' — sleek, compact, simple & attractive clickable studio bar
  return (
    <a
      href={CREATOR_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="By Richkeyrick (www.Richkeyrick.com) — Ingin membuat aplikasi atau game custom? Hubungi Richkeyrick"
      className="group relative z-10 w-full max-w-[340px] rounded-xl bg-slate-900/90 hover:bg-slate-900 border border-amber-300/60 px-2.5 py-1.5 text-center shadow-xs transition-transform active:scale-[0.99] block"
    >
      <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold text-amber-200">
        <span>© By Richkeyrick</span>
        <span className="text-sky-300 group-hover:underline underline-offset-2 inline-flex items-center gap-0.5">
          (www.Richkeyrick.com)
          <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        </span>
      </div>
      <p className="text-[10px] font-bold text-white/95 group-hover:text-amber-300 transition-colors truncate">
        Ingin membuat aplikasi atau game custom?{' '}
        <span className="text-amber-300 underline decoration-amber-300/70 underline-offset-2">
          Hubungi Richkeyrick
        </span>
      </p>
    </a>
  );
}
