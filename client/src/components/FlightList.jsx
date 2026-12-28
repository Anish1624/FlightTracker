import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  ChevronRight,
  Plane,
  ArrowUpDown,
  Filter,
  Clock,
} from 'lucide-react';
import AirlineBadge from './AirlineBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatIstTime, formatDuration } from '../utils/formatTime.js';

const STATUS_OPTIONS = [
  'All',
  'Scheduled',
  'Boarding',
  'Departed',
  'In Air',
  'Landed',
  'Delayed',
  'Cancelled',
];

export default function FlightList({
  flights,
  onSelectFlight,
  isFlightSaved,
  onToggleSave,
}) {
  const [sortBy, setSortBy] = useState('dep-asc'); // 'dep-asc' | 'dep-desc' | 'arr-asc'
  const [airlineFilter, setAirlineFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('All');

  const airlineOptions = useMemo(() => {
    const map = new Map();
    for (const f of flights || []) {
      const key = f.airline?.iata || f.airline?.name;
      if (key && !map.has(key)) {
        map.set(key, f.airline?.name || key);
      }
    }
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [flights]);

  const filteredAndSorted = useMemo(() => {
    if (!flights) return [];
    const list = flights.filter((f) => {
      if (airlineFilter !== 'ALL') {
        const key = f.airline?.iata || f.airline?.name;
        if (key !== airlineFilter) return false;
      }
      if (statusFilter !== 'All') {
        if (statusFilter === 'Delayed') {
          if (f.status !== 'Delayed' && !(f.delayMinutes >= 5 && f.status !== 'Cancelled')) {
            return false;
          }
        } else if (f.status !== statusFilter) {
          return false;
        }
      }
      return true;
    });

    list.sort((a, b) => {
      const depA = Date.parse(a.departure?.scheduledUtc || '') || 0;
      const depB = Date.parse(b.departure?.scheduledUtc || '') || 0;
      const arrA = Date.parse(a.arrival?.scheduledUtc || '') || 0;
      const arrB = Date.parse(b.arrival?.scheduledUtc || '') || 0;

      if (sortBy === 'dep-desc') return depB - depA;
      if (sortBy === 'arr-asc') return arrA - arrB;
      return depA - depB;
    });

    return list;
  }, [flights, sortBy, airlineFilter, statusFilter]);

  if (!flights || flights.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header + Sort & Filter Toolbar */}
      <div className="glass-panel rounded-2xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#F5F7FF] sm:text-base">
              {filteredAndSorted.length} of {flights.length}{' '}
              {flights.length === 1 ? 'Flight' : 'Flights'}
            </h2>
            <p className="text-xs text-[#A7B3C8]">
              Select any flight card for full timeline, aircraft info, and map
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sort Select */}
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#38BDF8]" />
              <select
                aria-label="Sort flights"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-700/80 bg-[#080D1A] py-1.5 pl-8 pr-3 text-xs font-semibold text-[#F5F7FF] focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="dep-asc">Departure: Earliest</option>
                <option value="dep-desc">Departure: Latest</option>
                <option value="arr-asc">Arrival: Earliest</option>
              </select>
            </div>

            {/* Airline Filter */}
            {airlineOptions.length > 1 && (
              <div className="relative flex items-center">
                <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#38BDF8]" />
                <select
                  aria-label="Filter by airline"
                  value={airlineFilter}
                  onChange={(e) => setAirlineFilter(e.target.value)}
                  className="rounded-xl border border-slate-700/80 bg-[#080D1A] py-1.5 pl-8 pr-3 text-xs font-semibold text-[#F5F7FF] focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="ALL">All Airlines ({airlineOptions.length})</option>
                  {airlineOptions.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-3">
          {STATUS_OPTIONS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#38BDF8] text-[#080D1A]'
                    : 'border border-slate-700/70 bg-[#080D1A]/70 text-[#A7B3C8] hover:border-slate-600 hover:text-[#F5F7FF]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty after filter */}
      {filteredAndSorted.length === 0 ? (
        <div className="glass-panel rounded-2xl p-6 text-center text-sm text-[#A7B3C8]">
          No flights match the current airline or status filters.{' '}
          <button
            type="button"
            onClick={() => {
              setAirlineFilter('ALL');
              setStatusFilter('All');
            }}
            className="font-semibold text-[#38BDF8] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAndSorted.map((flight, index) => {
            const saved = isFlightSaved(flight.id);
            const depScheduled = formatIstTime(flight.departure?.scheduledUtc, false);
            const depLatestIso =
              flight.departure?.actualUtc ||
              flight.departure?.estimatedUtc ||
              flight.departure?.scheduledUtc;
            const depLatest = formatIstTime(depLatestIso, false);
            const depChanged = depLatest !== depScheduled && depScheduled !== 'TBA';

            const arrScheduled = formatIstTime(flight.arrival?.scheduledUtc, false);
            const arrLatestIso =
              flight.arrival?.actualUtc ||
              flight.arrival?.estimatedUtc ||
              flight.arrival?.scheduledUtc;
            const arrLatest = formatIstTime(arrLatestIso, false);
            const arrChanged = arrLatest !== arrScheduled && arrScheduled !== 'TBA';

            const durationLabel = formatDuration(flight.durationMinutes);

            return (
              <motion.article
                key={flight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.24) }}
                className="glass-panel group rounded-2xl p-4 transition duration-200 hover:border-[#38BDF8]/45 hover:shadow-[0_14px_34px_-16px_rgba(56,189,248,0.3)] sm:p-5"
              >
                {/* Top Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <AirlineBadge iata={flight.airline?.iata} name={flight.airline?.name} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-sm font-bold text-[#F5F7FF]">
                          {flight.flightNumber}
                        </span>
                        <span className="truncate text-xs font-medium text-[#A7B3C8]">
                          {flight.airline?.name}
                        </span>
                      </div>
                      {flight.aircraft?.model && (
                        <div className="text-[11px] text-slate-400">
                          Aircraft: {flight.aircraft.model}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={flight.status} delayMinutes={flight.delayMinutes} />
                    <button
                      type="button"
                      onClick={() => onToggleSave(flight)}
                      aria-label={saved ? 'Remove from Saved Flights' : 'Save Flight'}
                      title={saved ? 'Saved' : 'Save flight'}
                      className={`rounded-xl border p-2 transition ${
                        saved
                          ? 'border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]'
                          : 'border-slate-700/70 bg-[#0D1628] text-[#A7B3C8] hover:border-slate-600 hover:text-[#F5F7FF]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Main Route & Timing Grid */}
                <button
                  type="button"
                  onClick={() => onSelectFlight(flight)}
                  className="block w-full text-left focus:outline-none"
                >
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
                    {/* Departure */}
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-code text-xl font-bold text-[#F5F7FF] sm:text-2xl">
                          {depLatest}
                        </span>
                        <span className="text-[11px] font-medium text-[#A7B3C8]">IST</span>
                        {depChanged && (
                          <span className="font-mono-code text-xs text-slate-500 line-through">
                            {depScheduled}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#F5F7FF] sm:text-sm">
                        {flight.departure?.city}{' '}
                        <span className="font-mono-code text-[#38BDF8]">
                          ({flight.departure?.iata || '—'})
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#A7B3C8]">
                        {flight.departure?.terminal ? `Terminal ${flight.departure.terminal}` : 'Terminal TBA'}
                        {flight.departure?.gate ? ` • Gate ${flight.departure.gate}` : ''}
                      </div>
                    </div>

                    {/* Center Flight Path */}
                    <div className="flex flex-col items-center px-1 text-center">
                      {durationLabel && (
                        <span className="mb-1 inline-flex items-center gap-1 font-mono-code text-[11px] font-medium text-[#A7B3C8]">
                          <Clock className="h-3 w-3 text-[#38BDF8]" />
                          {durationLabel}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                        <span className="h-[1px] w-8 bg-gradient-to-r from-[#38BDF8] to-slate-600 sm:w-16" />
                        <Plane className="h-4 w-4 text-[#38BDF8] transition group-hover:translate-x-0.5" />
                        <span className="h-[1px] w-8 bg-gradient-to-r from-slate-600 to-[#22C55E] sm:w-16" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                      </div>
                    </div>

                    {/* Arrival */}
                    <div className="text-right">
                      <div className="flex items-baseline justify-end gap-2">
                        {arrChanged && (
                          <span className="font-mono-code text-xs text-slate-500 line-through">
                            {arrScheduled}
                          </span>
                        )}
                        <span className="font-mono-code text-xl font-bold text-[#F5F7FF] sm:text-2xl">
                          {arrLatest}
                        </span>
                        <span className="text-[11px] font-medium text-[#A7B3C8]">IST</span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#F5F7FF] sm:text-sm">
                        {flight.arrival?.city}{' '}
                        <span className="font-mono-code text-[#38BDF8]">
                          ({flight.arrival?.iata || '—'})
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#A7B3C8]">
                        {flight.arrival?.terminal ? `Terminal ${flight.arrival.terminal}` : 'Terminal TBA'}
                        {flight.arrival?.gate ? ` • Gate ${flight.arrival.gate}` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                    <span className="text-[#A7B3C8]">
                      {flight.delayMinutes >= 5 && flight.status !== 'Cancelled' ? (
                        <span className="font-semibold text-[#F59E0B]">
                          Delayed by {flight.delayMinutes} min
                        </span>
                      ) : (
                        'Live schedule status'
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#38BDF8] transition group-hover:translate-x-0.5">
                      <span>View Flight Details</span>
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
