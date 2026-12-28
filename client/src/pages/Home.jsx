import { Info, Route, Radar, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import SearchTabs from '../components/SearchTabs.jsx';
import FlightList from '../components/FlightList.jsx';
import FlightNumberResult from '../components/FlightNumberResult.jsx';
import AirportDashboard from '../components/AirportDashboard.jsx';
import { FlightCardsSkeleton, AirportDashboardSkeleton } from '../components/Skeletons.jsx';
import { ErrorState, EmptyState } from '../components/StatusFeedback.jsx';

export default function Home({
  searchMode,
  results,
  loading,
  error,
  errorCode,
  emptyMessage,
  infoNote,
  isDemo,
  hasSearched,
  airportInfo,
  arrivalsData,
  departuresData,
  airportHours,
  airportRefreshing,
  recentAirports,
  recentFlights,
  recentRoutes,
  onClearHistory,
  onModeChange,
  onSearchRoute,
  onSearchNumber,
  onSearchAirport,
  onChangeAirportHours,
  onRefreshAirport,
  onRetry,
  onSelectFlight,
  isFlightSaved,
  onToggleSave,
}) {
  return (
    <div className="space-y-6">
      {/* Subtle Hero Subtitle */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/25 bg-[#111D32]/80 px-3 py-1 text-[11px] font-semibold text-[#38BDF8]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#38BDF8]" />
          <span>Live Aviation Schedules &amp; Real-Time Flight Radar</span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F5F7FF] sm:text-3xl">
          Track Any Flight, Route, or Airport
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl text-xs text-[#A7B3C8] sm:text-sm">
          Monitor live departures, arrivals, gate updates, delays, and airborne positions in real time.
        </p>
      </div>

      {isDemo && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FDE68A]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <div>
            <strong>Demo Mode is active:</strong> Displaying realistic sample data. Set{' '}
            <code className="rounded bg-[#080D1A] px-1.5 py-0.5 font-mono-code text-[#38BDF8]">
              DEMO_MODE=false
            </code>{' '}
            and add your AirLabs key in{' '}
            <code className="rounded bg-[#080D1A] px-1.5 py-0.5 font-mono-code text-[#38BDF8]">
              server/.env
            </code>{' '}
            for live data.
          </div>
        </div>
      )}

      {/* Main 3-Mode Search Interface */}
      <SearchTabs
        activeMode={searchMode}
        onModeChange={onModeChange}
        onSearchRoute={onSearchRoute}
        onSearchNumber={onSearchNumber}
        onSearchAirport={onSearchAirport}
        loading={loading}
        recentAirports={recentAirports}
        recentFlights={recentFlights}
        recentRoutes={recentRoutes}
        onClearHistory={onClearHistory}
      />

      {/* Loading Skeletons */}
      {loading &&
        (searchMode === 'airport' ? (
          <AirportDashboardSkeleton />
        ) : (
          <FlightCardsSkeleton count={searchMode === 'number' ? 1 : 3} />
        ))}

      {/* API Note */}
      {!loading && infoNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 p-3.5 text-xs text-[#BAE6FD]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>{infoNote}</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <ErrorState error={error} errorCode={errorCode} onRetry={onRetry} />
      )}

      {/* Empty State */}
      {!loading && !error && emptyMessage && (
        <EmptyState message={emptyMessage} />
      )}

      {/* Mode 1: Route Search Results */}
      {!loading && !error && searchMode === 'route' && results.length > 0 && (
        <FlightList
          flights={results}
          onSelectFlight={onSelectFlight}
          isFlightSaved={isFlightSaved}
          onToggleSave={onToggleSave}
        />
      )}

      {/* Mode 2: Flight Number Results */}
      {!loading && !error && searchMode === 'number' && results.length > 0 && (
        <FlightNumberResult
          flights={results}
          onSelectFlight={onSelectFlight}
          isFlightSaved={isFlightSaved}
          onToggleSave={onToggleSave}
        />
      )}

      {/* Mode 3: Airport Dashboard */}
      {!loading && !error && searchMode === 'airport' && airportInfo && (
        <AirportDashboard
          airport={airportInfo}
          arrivalsData={arrivalsData}
          departuresData={departuresData}
          hours={airportHours}
          onChangeHours={onChangeAirportHours}
          onRefresh={onRefreshAirport}
          refreshing={airportRefreshing}
          onSelectFlight={onSelectFlight}
        />
      )}

      {/* Initial Capability Cards before first search */}
      {!loading && !hasSearched && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => onModeChange('route')}
            className="glass-panel rounded-2xl p-4 text-left transition hover:border-[#38BDF8]/45"
          >
            <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/12 text-[#38BDF8]">
              <Route className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#F5F7FF]">Route Finder</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A7B3C8]">
              Compare all flights between any two airports with durations, terminals, and delay filters.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('number')}
            className="glass-panel rounded-2xl p-4 text-left transition hover:border-[#38BDF8]/45"
          >
            <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/12 text-[#38BDF8]">
              <Radar className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#F5F7FF]">Live Flight Radar</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A7B3C8]">
              Track a flight number for real-time aircraft coordinates, altitude, gates, and inbound leg.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('airport')}
            className="glass-panel rounded-2xl p-4 text-left transition hover:border-[#38BDF8]/45"
          >
            <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/12 text-[#38BDF8]">
              <Building2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#F5F7FF]">Airport Boards</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A7B3C8]">
              Inspect live arrivals, departures, delay statistics, and terminal gates for any airport.
            </p>
          </button>
        </motion.section>
      )}
    </div>
  );
}
