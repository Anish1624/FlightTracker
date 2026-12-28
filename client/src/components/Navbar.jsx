import { Plane, Bookmark, Search } from 'lucide-react';

export default function Navbar({ activePage, onNavigate, savedCount, isDemo }) {
  return (
    <header className="sticky top-0 z-30 bg-indigo-700 text-white shadow-sm">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex min-w-0 items-center gap-2 text-left focus:outline-none sm:gap-2.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-9 sm:w-9">
            <Plane className="h-4 w-4 text-white sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-bold tracking-tight whitespace-nowrap sm:text-lg">
                Flight Track India
              </span>
              {isDemo && (
                <span className="shrink-0 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-900 sm:text-[10px]">
                  Demo
                </span>
              )}
            </div>
            <p className="hidden text-[11px] text-indigo-100 sm:block">
              Live status in IST • Check before you leave
            </p>
          </div>
        </button>

        <nav className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:gap-1.5 sm:px-3 sm:text-sm ${
              activePage === 'home' || activePage === 'detail'
                ? 'bg-white text-indigo-700'
                : 'text-indigo-100 hover:bg-white/10'
            }`}
          >
            <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('my-flights')}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:gap-1.5 sm:px-3 sm:text-sm ${
              activePage === 'my-flights'
                ? 'bg-white text-indigo-700'
                : 'text-indigo-100 hover:bg-white/10'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>My Flights</span>
            {savedCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activePage === 'my-flights'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-white/20 text-white'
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
