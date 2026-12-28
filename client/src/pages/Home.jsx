import { AlertCircle, Info, Plane, SearchX } from 'lucide-react';
import SearchTabs from '../components/SearchTabs.jsx';
import FlightList from '../components/FlightList.jsx';

export default function Home({
  results,
  loading,
  error,
  emptyMessage,
  infoNote,
  isDemo,
  hasSearched,
  onSearchNumber,
  onSearchRoute,
  onTabChange,
  onSelectFlight,
  isFlightSaved,
  onToggleSave,
}) {
  return (
    <div className="space-y-5">
      {isDemo && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>Demo Mode is active:</strong> Showing sample Indian flights (works with{' '}
            <code className="rounded bg-amber-100 px-1 font-semibold">6E 2045</code>,{' '}
            <code className="rounded bg-amber-100 px-1 font-semibold">AI 865</code>, or any Indian
            airport pair like <code className="rounded bg-amber-100 px-1 font-semibold">DEL → BOM</code>
            ). Add your free AirLabs key in <code className="rounded bg-amber-100 px-1">server/.env</code>{' '}
            and set <code className="rounded bg-amber-100 px-1">DEMO_MODE=false</code> for live flights.
          </div>
        </div>
      )}

      <SearchTabs
        onSearchNumber={onSearchNumber}
        onSearchRoute={onSearchRoute}
        onTabChange={onTabChange}
        loading={loading}
      />

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <Plane className="mx-auto mb-2 h-7 w-7 animate-bounce text-indigo-600" />
          <p className="text-sm font-semibold text-slate-700">
            Checking latest flight status...
          </p>
        </div>
      )}

      {!loading && infoNote && (
        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <span>{infoNote}</span>
        </div>
      )}

      {!loading && emptyMessage && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-xs">
          <SearchX className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
          <div>
            <div className="font-bold text-slate-900">No matching flights found</div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{emptyMessage}</p>
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <div className="font-bold">Could not load flights</div>
            <p className="mt-0.5 text-xs sm:text-sm">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <FlightList
          flights={results}
          onSelectFlight={onSelectFlight}
          isFlightSaved={isFlightSaved}
          onToggleSave={onToggleSave}
        />
      )}

      {!loading && !hasSearched && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500">
          Check live departure status, delays in IST, terminal &amp; gate info before leaving for
          the airport.
        </div>
      )}
    </div>
  );
}
