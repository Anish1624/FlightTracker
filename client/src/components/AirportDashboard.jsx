import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  PlaneLanding,
  PlaneTakeoff,
  AlertTriangle,
  XCircle,
  Clock,
  RefreshCw,
  MapPin,
  Search,
  ChevronRight,
  Info,
} from 'lucide-react';
import AirlineBadge from './AirlineBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatIstTime, formatIstShortDate } from '../utils/formatTime.js';

const TIME_RANGES = [
  { value: 3, label: 'Next 3 hours' },
  { value: 6, label: 'Next 6 hours' },
  { value: 12, label: 'Next 12 hours' },
  { value: 24, label: 'Next 24 hours' },
];

const BOARD_FILTERS = [
  'All flights',
  'Scheduled',
  'Boarding',
  'Departed',
  'In Air',
  'Landed',
  'Delayed',
  'Cancelled',
];

export default function AirportDashboard({
  airport,
  arrivalsData,
  departuresData,
  hours,
  onChangeHours,
  onRefresh,
  refreshing,
  onSelectFlight,
}) {
  const [boardTab, setBoardTab] = useState('arrivals'); // 'arrivals' | 'departures'
  const [statusFilter, setStatusFilter] = useState('All flights');
  const [queryFilter, setQueryFilter] = useState('');

  const arrivals = arrivalsData?.flights || [];
  const departures = departuresData?.flights || [];

  const combinedStats = useMemo(() => {
    const arrStats = arrivalsData?.stats || {};
    const depStats = departuresData?.stats || {};
    return {
      totalArrivals: arrStats.total ?? arrivals.length,
      totalDepartures: depStats.total ?? departures.length,
      delayedFlights: (arrStats.delayed || 0) + (depStats.delayed || 0),
      cancelledFlights: (arrStats.cancelled || 0) + (depStats.cancelled || 0),
    };
  }, [arrivalsData, departuresData, arrivals.length, departures.length]);

  const activeData = boardTab === 'arrivals' ? arrivalsData : departuresData;
  const activeFlights = boardTab === 'arrivals' ? arrivals : departures;

  const filteredFlights = useMemo(() => {
    const q = queryFilter.trim().toLowerCase();
    return activeFlights.filter((f) => {
      if (statusFilter !== 'All flights') {
        if (statusFilter === 'Delayed') {
          if (f.status !== 'Delayed' && !(f.delayMinutes >= 5 && f.status !== 'Cancelled')) {
            return false;
          }
        } else if (f.status !== statusFilter) {
          return false;
        }
      }

      if (q) {
        const peer = boardTab === 'arrivals' ? f.departure : f.arrival;
        const haystack = `${f.flightNumber} ${f.airline?.name || ''} ${peer?.iata || ''} ${
          peer?.city || ''
        }`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [activeFlights, statusFilter, queryFilter, boardTab]);

  const windowStartText = formatIstTime(activeData?.timeWindow?.startUtc, false);
  const windowEndText = formatIstTime(activeData?.timeWindow?.endUtc, true);
  const dateText = formatIstShortDate(activeData?.timeWindow?.startUtc, true);

  if (!airport) return null;

  return (
    <div className="space-y-5">
      {/* Airport Identity Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-5"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3 py-1 font-mono-code text-lg font-extrabold text-[#38BDF8]">
                {airport.iata}
              </span>
              {airport.icao && (
                <span className="rounded-lg border border-slate-700/80 bg-[#080D1A] px-2 py-0.5 font-mono-code text-xs font-semibold text-[#A7B3C8]">
                  ICAO: {airport.icao}
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#F5F7FF] sm:text-2xl">
              {airport.iata} – {airport.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#A7B3C8] sm:text-sm">
              {(airport.city || airport.country) && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" />
                  {[airport.city, airport.country].filter(Boolean).join(', ')}
                </span>
              )}
              {dateText && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#A7B3C8]">
                  <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                  {dateText} • Window: {windowStartText} – {windowEndText}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-700/80 bg-[#0D1628] px-4 py-2.5 text-xs font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8] disabled:opacity-60 sm:self-center"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-[#38BDF8]' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Board'}</span>
          </button>
        </div>

        {/* Time-range Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A7B3C8]">
            Schedule Time Range
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TIME_RANGES.map((tr) => {
              const active = hours === tr.value;
              return (
                <button
                  key={tr.value}
                  type="button"
                  onClick={() => onChangeHours(tr.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#38BDF8] text-[#080D1A] shadow-[0_0_16px_rgba(56,189,248,0.3)]'
                      : 'border border-slate-700/70 bg-[#080D1A] text-[#A7B3C8] hover:border-slate-600 hover:text-[#F5F7FF]'
                  }`}
                >
                  {tr.label}
                </button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 4 Airport Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A7B3C8]">
            <span>Total Arrivals</span>
            <PlaneLanding className="h-4 w-4 text-[#22C55E]" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-extrabold text-[#F5F7FF]">
            {combinedStats.totalArrivals}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Next {hours}h window</div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A7B3C8]">
            <span>Total Departures</span>
            <PlaneTakeoff className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-extrabold text-[#F5F7FF]">
            {combinedStats.totalDepartures}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Next {hours}h window</div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A7B3C8]">
            <span>Delayed Flights</span>
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-extrabold text-[#F59E0B]">
            {combinedStats.delayedFlights}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Arrivals + Departures</div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A7B3C8]">
            <span>Cancelled Flights</span>
            <XCircle className="h-4 w-4 text-[#EF4444]" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-extrabold text-[#EF4444]">
            {combinedStats.cancelledFlights}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Arrivals + Departures</div>
        </div>
      </div>

      {/* API Coverage Note if AirLabs 100-item cap reached */}
      {activeData?.note && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 p-3.5 text-xs text-[#BAE6FD]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>{activeData.note}</span>
        </div>
      )}

      {/* Arrivals / Departures Tabs + Filters */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Arrivals / Departures Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-[#080D1A] p-1 sm:w-80">
            <button
              type="button"
              onClick={() => setBoardTab('arrivals')}
              className={`relative flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                boardTab === 'arrivals' ? 'text-[#080D1A]' : 'text-[#A7B3C8] hover:text-[#F5F7FF]'
              }`}
            >
              {boardTab === 'arrivals' && (
                <motion.span
                  layoutId="board-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#38BDF8]"
                />
              )}
              <PlaneLanding className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Arrivals ({arrivals.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setBoardTab('departures')}
              className={`relative flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                boardTab === 'departures' ? 'text-[#080D1A]' : 'text-[#A7B3C8] hover:text-[#F5F7FF]'
              }`}
            >
              {boardTab === 'departures' && (
                <motion.span
                  layoutId="board-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#38BDF8]"
                />
              )}
              <PlaneTakeoff className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Departures ({departures.length})</span>
            </button>
          </div>

          {/* Quick Board Search */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A7B3C8]" />
            <input
              type="text"
              value={queryFilter}
              onChange={(e) => setQueryFilter(e.target.value)}
              placeholder="Filter flight, airline, city..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#080D1A] py-2 pl-9 pr-3 text-xs text-[#F5F7FF] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 border-b border-slate-800/80 pb-3.5">
          {BOARD_FILTERS.map((flt) => {
            const active = statusFilter === flt;
            return (
              <button
                key={flt}
                type="button"
                onClick={() => setStatusFilter(flt)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#38BDF8] text-[#080D1A]'
                    : 'border border-slate-700/70 bg-[#080D1A]/70 text-[#A7B3C8] hover:border-slate-600 hover:text-[#F5F7FF]'
                }`}
              >
                {flt}
              </button>
            );
          })}
        </div>

        {/* Board Table / Cards */}
        {filteredFlights.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#A7B3C8]">
            No {boardTab} match the selected status or filter in this {hours}-hour window.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {filteredFlights.map((flight) => {
              const side = boardTab === 'arrivals' ? flight.arrival : flight.departure;
              const peer = boardTab === 'arrivals' ? flight.departure : flight.arrival;

              const scheduled = formatIstTime(side?.scheduledUtc, false);
              const estimated = side?.estimatedUtc ? formatIstTime(side.estimatedUtc, false) : null;
              const actual = side?.actualUtc ? formatIstTime(side.actualUtc, false) : null;

              return (
                <button
                  key={flight.id}
                  type="button"
                  onClick={() => onSelectFlight(flight)}
                  className="group flex w-full flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#0D1628]/75 p-3.5 text-left transition hover:border-[#38BDF8]/50 hover:bg-[#111D32] sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Airline & Flight + Peer Airport */}
                  <div className="flex min-w-0 items-center gap-3">
                    <AirlineBadge
                      iata={flight.airline?.iata}
                      name={flight.airline?.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-sm font-bold text-[#F5F7FF]">
                          {flight.flightNumber}
                        </span>
                        <span className="text-xs text-[#A7B3C8]">{flight.airline?.name}</span>
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold text-[#F5F7FF]">
                        {boardTab === 'arrivals' ? 'From: ' : 'To: '}
                        <span className="text-[#38BDF8] font-mono-code">
                          {peer?.iata || '—'}
                        </span>{' '}
                        <span className="font-normal text-[#A7B3C8]">
                          {peer?.city && peer.city !== peer.iata ? `• ${peer.city}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Times, Terminal/Gate, Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-5">
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Scheduled</div>
                        <div className="font-mono-code font-bold text-[#F5F7FF]">{scheduled}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Estimated</div>
                        <div
                          className={`font-mono-code font-semibold ${
                            estimated && estimated !== scheduled
                              ? 'text-[#F59E0B]'
                              : 'text-[#A7B3C8]'
                          }`}
                        >
                          {estimated || '—'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-slate-400">Actual</div>
                        <div className="font-mono-code font-semibold text-[#22C55E]">
                          {actual || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right text-[11px] text-[#A7B3C8]">
                        <div>
                          T:{' '}
                          <strong className="font-mono-code text-[#F5F7FF]">
                            {side?.terminal || 'TBA'}
                          </strong>
                        </div>
                        <div>
                          G:{' '}
                          <strong className="font-mono-code text-[#F5F7FF]">
                            {side?.gate || 'TBA'}
                          </strong>
                        </div>
                      </div>

                      <StatusBadge status={flight.status} delayMinutes={flight.delayMinutes} />
                      <ChevronRight className="hidden h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-[#38BDF8] sm:block" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
