import { Plane, Bookmark, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar({ activePage, onNavigate, savedCount, isDemo }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080D1A]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="group flex min-w-0 items-center gap-2 text-left focus:outline-none sm:gap-3"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/30 bg-gradient-to-br from-[#111D32] to-[#0D1628] text-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.16)] transition group-hover:border-[#38BDF8]/60 sm:h-10 sm:w-10">
            <Plane className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-display text-xs font-bold tracking-[0.09em] whitespace-nowrap text-[#F5F7FF] sm:text-base sm:tracking-[0.16em]">
                FLIGHT TRACKER
              </span>
              {isDemo && (
                <span className="shrink-0 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FBBF24] sm:px-2 sm:text-[10px]">
                  Demo
                </span>
              )}
            </div>
            <p className="hidden text-[11px] text-[#A7B3C8] sm:block">
              Real-Time Aviation Radar &amp; Live Airport Schedules
            </p>
          </div>
        </button>

        <nav className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-800 bg-[#0D1628] p-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`relative flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:gap-1.5 sm:px-3 sm:text-sm ${
              activePage === 'home' || activePage === 'detail'
                ? 'text-[#080D1A]'
                : 'text-[#A7B3C8] hover:text-[#F5F7FF]'
            }`}
          >
            {(activePage === 'home' || activePage === 'detail') && (
              <motion.span
                layoutId="nav-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#38BDF8]"
              />
            )}
            <Search className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="relative z-10">Explore</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('my-flights')}
            className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm ${
              activePage === 'my-flights'
                ? 'text-[#080D1A]'
                : 'text-[#A7B3C8] hover:text-[#F5F7FF]'
            }`}
          >
            {activePage === 'my-flights' && (
              <motion.span
                layoutId="nav-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#38BDF8]"
              />
            )}
            <Bookmark className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="relative z-10">Saved</span>
            {savedCount > 0 && (
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activePage === 'my-flights'
                    ? 'bg-[#080D1A]/20 text-[#080D1A]'
                    : 'bg-[#38BDF8]/20 text-[#38BDF8]'
                }`}
              >
                {savedCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
