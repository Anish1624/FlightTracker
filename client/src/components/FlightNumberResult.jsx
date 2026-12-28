import { motion } from 'framer-motion';
import {
  Bookmark,
  ChevronRight,
  PlaneTakeoff,
  PlaneLanding,
  Clock,
  Plane,
  Info,
} from 'lucide-react';
import AirlineBadge from './AirlineBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import FlightMap from './FlightMap.jsx';
import {
  formatIstTime,
  formatIstShortDate,
  formatDuration,
} from '../utils/formatTime.js';

function TimeDetailTile({ label, isoUtc, highlight = false }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#080D1A]/80 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
        {label}
      </div>
      <div
        className={`mt-0.5 font-mono-code text-sm font-bold ${
          highlight ? 'text-[#F59E0B]' : isoUtc ? 'text-[#F5F7FF]' : 'text-slate-500'
        }`}
      >
        {isoUtc ? formatIstTime(isoUtc) : 'Not reported'}
      </div>
    </div>
  );
}

export default function FlightNumberResult({
  flights,
  onSelectFlight,
  isFlightSaved,
  onToggleSave,
}) {
  if (!flights || flights.length === 0) return null;

  return (
    <div className="space-y-4">
      {flights.map((flight, idx) => {
        const saved = isFlightSaved(flight.id);
        const durationLabel = formatDuration(flight.durationMinutes);
        const depDate = formatIstShortDate(flight.departure?.scheduledUtc, true);
        const hasAircraft =
          flight.aircraft?.model ||
          flight.aircraft?.icao ||
          flight.aircraft?.registration ||
          flight.aircraft?.manufacturer;

        return (
          <motion.article
            key={flight.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className="glass-panel space-y-5 rounded-2xl p-4 sm:p-6"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3.5">
                <AirlineBadge iata={flight.airline?.iata} name={flight.airline?.name} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-mono-code text-xl font-extrabold text-[#F5F7FF] sm:text-2xl">
                      {flight.flightNumber}
                    </h2>
                    <StatusBadge
                      status={flight.status}
                      delayMinutes={flight.delayMinutes}
                      size="lg"
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-[#A7B3C8] sm:text-sm">
                    {flight.airline?.name}
                    {depDate ? ` • ${depDate}` : ''}
                    {durationLabel ? ` • ${durationLabel}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(flight)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    saved
                      ? 'border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]'
                      : 'border-slate-700/80 bg-[#0D1628] text-[#A7B3C8] hover:text-[#F5F7FF]'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectFlight(flight)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#38BDF8] px-3.5 py-2 text-xs font-bold text-[#080D1A] transition hover:brightness-110"
                >
                  <span>Full Details</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Departure & Arrival Blocks */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Departure */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#0D1628]/80 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                    <PlaneTakeoff className="h-4 w-4" />
                    Departure
                  </span>
                  <span className="font-mono-code text-xs font-bold text-[#F5F7FF]">
                    {flight.departure?.iata || '—'}
                  </span>
                </div>
                <div className="text-base font-bold text-[#F5F7FF]">
                  {flight.departure?.city} ({flight.departure?.iata || '—'})
                </div>
                <div className="mb-3 text-xs text-[#A7B3C8]">
                  {flight.departure?.airportName}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <TimeDetailTile label="Scheduled" isoUtc={flight.departure?.scheduledUtc} />
                  <TimeDetailTile
                    label="Estimated"
                    isoUtc={flight.departure?.estimatedUtc}
                    highlight={
                      Boolean(flight.departure?.estimatedUtc) &&
                      flight.departure?.estimatedUtc !== flight.departure?.scheduledUtc
                    }
                  />
                  <TimeDetailTile label="Actual" isoUtc={flight.departure?.actualUtc} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-[#080D1A]/70 px-3 py-2 text-[#A7B3C8]">
                    Terminal:{' '}
                    <strong className="font-mono-code text-[#F5F7FF]">
                      {flight.departure?.terminal || 'TBA'}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[#080D1A]/70 px-3 py-2 text-[#A7B3C8]">
                    Gate:{' '}
                    <strong className="font-mono-code text-[#F5F7FF]">
                      {flight.departure?.gate || 'TBA'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Arrival */}
              <div className="rounded-2xl border border-slate-800/90 bg-[#0D1628]/80 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#22C55E]">
                    <PlaneLanding className="h-4 w-4" />
                    Arrival
                  </span>
                  <span className="font-mono-code text-xs font-bold text-[#F5F7FF]">
                    {flight.arrival?.iata || '—'}
                  </span>
                </div>
                <div className="text-base font-bold text-[#F5F7FF]">
                  {flight.arrival?.city} ({flight.arrival?.iata || '—'})
                </div>
                <div className="mb-3 text-xs text-[#A7B3C8]">
                  {flight.arrival?.airportName}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <TimeDetailTile label="Scheduled" isoUtc={flight.arrival?.scheduledUtc} />
                  <TimeDetailTile
                    label="Estimated"
                    isoUtc={flight.arrival?.estimatedUtc}
                    highlight={
                      Boolean(flight.arrival?.estimatedUtc) &&
                      flight.arrival?.estimatedUtc !== flight.arrival?.scheduledUtc
                    }
                  />
                  <TimeDetailTile label="Actual" isoUtc={flight.arrival?.actualUtc} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-[#080D1A]/70 px-3 py-2 text-[#A7B3C8]">
                    Terminal:{' '}
                    <strong className="font-mono-code text-[#F5F7FF]">
                      {flight.arrival?.terminal || 'TBA'}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[#080D1A]/70 px-3 py-2 text-[#A7B3C8]">
                    Gate:{' '}
                    <strong className="font-mono-code text-[#F5F7FF]">
                      {flight.arrival?.gate || 'TBA'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Aircraft & Delay Info Bar */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800/80 bg-[#0D1628]/70 p-3.5 text-xs">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#F5F7FF]">
                  <Plane className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Aircraft Details</span>
                </div>
                {hasAircraft ? (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#A7B3C8]">
                    {flight.aircraft.model && (
                      <span>
                        Model: <strong className="text-[#F5F7FF]">{flight.aircraft.model}</strong>
                      </span>
                    )}
                    {flight.aircraft.registration && (
                      <span>
                        Reg:{' '}
                        <strong className="font-mono-code text-[#F5F7FF]">
                          {flight.aircraft.registration}
                        </strong>
                      </span>
                    )}
                    {flight.aircraft.manufacturer && (
                      <span>
                        Manufacturer:{' '}
                        <strong className="text-[#F5F7FF]">{flight.aircraft.manufacturer}</strong>
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-[#A7B3C8]">
                    Aircraft registration/type not yet published by the API.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0D1628]/70 p-3.5 text-xs">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#F5F7FF]">
                  <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Delay &amp; Flight Progress</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[#A7B3C8]">
                  <span>
                    Delay:{' '}
                    <strong
                      className={
                        flight.delayMinutes >= 5 ? 'text-[#F59E0B]' : 'text-[#22C55E]'
                      }
                    >
                      {flight.delayMinutes > 0 ? `${flight.delayMinutes} min` : 'On Schedule'}
                    </strong>
                  </span>
                  {flight.progressPercent !== null && (
                    <span>
                      Progress:{' '}
                      <strong className="font-mono-code text-[#38BDF8]">
                        {flight.progressPercent}%
                      </strong>
                    </span>
                  )}
                  {flight.etaMinutes !== null && (
                    <span>
                      ETA:{' '}
                      <strong className="font-mono-code text-[#F5F7FF]">
                        {flight.etaMinutes}m
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Leaflet Map (shown automatically when live coords or airport coords exist) */}
            {flight.live ? (
              <FlightMap flight={flight} heightClass="h-64 sm:h-72" />
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-[#0D1628]/60 p-3.5 text-xs text-[#A7B3C8]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>
                  Live ADS-B coordinates are only available while the aircraft is airborne with
                  active transponder tracking. Open{' '}
                  <button
                    type="button"
                    onClick={() => onSelectFlight(flight)}
                    className="font-semibold text-[#38BDF8] hover:underline"
                  >
                    Full Details
                  </button>{' '}
                  to view the airport route map, timeline, and inbound aircraft check.
                </span>
              </div>
            )}
          </motion.article>
        );
      })}
    </div>
  );
}
