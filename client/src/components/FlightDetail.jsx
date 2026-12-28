import {
  ArrowLeft,
  Bookmark,
  RefreshCw,
  PlaneTakeoff,
  PlaneLanding,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Info,
  Plane,
} from 'lucide-react';
import AirlineBadge from './AirlineBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import FlightMap from './FlightMap.jsx';
import {
  formatIstTime,
  formatIstShortDate,
  formatClockIst,
  formatDuration,
  getStatusTheme,
} from '../utils/formatTime.js';

function FlightTimeline({ flight }) {
  const isCancelled = flight.status === 'Cancelled';
  const steps = ['Scheduled', 'Boarding', 'Departed', 'In Air', 'Landed'];

  let currentStep = 0;
  if (flight.status === 'Boarding') currentStep = 1;
  else if (flight.status === 'Departed') currentStep = 2;
  else if (flight.status === 'In Air') currentStep = 3;
  else if (flight.status === 'Landed') currentStep = 4;

  const progressPct =
    flight.progressPercent !== null
      ? Math.max(0, Math.min(100, flight.progressPercent))
      : isCancelled
      ? 0
      : Math.round((currentStep / (steps.length - 1)) * 100);

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-[#F5F7FF]">Flight Progress &amp; Timeline</h2>
        {flight.durationMinutes && (
          <span className="font-mono-code text-xs text-[#A7B3C8]">
            Scheduled Duration: {formatDuration(flight.durationMinutes)}
          </span>
        )}
      </div>

      {isCancelled ? (
        <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3.5 text-xs text-[#FCA5A5]">
          This flight has been marked as <strong>Cancelled</strong> by the airline/airport feed.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#080D1A]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#22C55E] transition-all duration-500"
              style={{ width: `${Math.max(progressPct, 6)}%` }}
            />
          </div>

          <div className="grid grid-cols-5 gap-1 text-center">
            {steps.map((label, idx) => {
              const reached = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={label} className="flex flex-col items-center gap-1">
                  <span
                    className={`h-2.5 w-2.5 rounded-full border ${
                      isCurrent
                        ? 'border-[#38BDF8] bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                        : reached
                        ? 'border-[#22C55E] bg-[#22C55E]'
                        : 'border-slate-600 bg-[#080D1A]'
                    }`}
                  />
                  <span
                    className={`text-[10px] font-semibold sm:text-xs ${
                      isCurrent
                        ? 'text-[#38BDF8]'
                        : reached
                        ? 'text-[#F5F7FF]'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

function AirportSideCard({ title, icon: Icon, side, isArrival, accentClass }) {
  const scheduled = formatIstTime(side?.scheduledUtc);
  const estimated = side?.estimatedUtc ? formatIstTime(side.estimatedUtc) : null;
  const actual = side?.actualUtc ? formatIstTime(side.actualUtc) : null;
  const dateLabel = formatIstShortDate(side?.scheduledUtc, true);

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${accentClass}`}>
          <Icon className="h-4 w-4" />
          <span>{title}</span>
        </div>
        {dateLabel && (
          <span className="font-mono-code text-xs text-[#A7B3C8]">{dateLabel}</span>
        )}
      </div>

      <div className="mb-4">
        <div className="text-lg font-bold text-[#F5F7FF]">
          {side?.city || 'Unknown'}{' '}
          <span className="font-mono-code text-[#38BDF8]">({side?.iata || '—'})</span>
        </div>
        <div className="text-xs text-[#A7B3C8]">
          {side?.airportName}
          {side?.icao ? ` • ICAO ${side.icao}` : ''}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-[#080D1A]/80 p-3">
        <div>
          <div className="text-[10px] font-semibold uppercase text-[#A7B3C8]">Scheduled</div>
          <div className="mt-0.5 font-mono-code text-sm font-bold text-[#F5F7FF]">
            {scheduled}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase text-[#A7B3C8]">Estimated</div>
          <div
            className={`mt-0.5 font-mono-code text-sm font-bold ${
              estimated && estimated !== scheduled ? 'text-[#F59E0B]' : 'text-[#A7B3C8]'
            }`}
          >
            {estimated || '—'}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase text-[#A7B3C8]">Actual</div>
          <div className="mt-0.5 font-mono-code text-sm font-bold text-[#22C55E]">
            {actual || '—'}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-slate-800/80 bg-[#0D1628] px-3 py-2">
          <span className="text-[#A7B3C8]">Terminal: </span>
          <strong className="font-mono-code text-[#F5F7FF]">{side?.terminal || 'TBA'}</strong>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#0D1628] px-3 py-2">
          <span className="text-[#A7B3C8]">Gate: </span>
          <strong className="font-mono-code text-[#F5F7FF]">{side?.gate || 'TBA'}</strong>
        </div>
        {isArrival && side?.baggageBelt && (
          <div className="col-span-2 rounded-xl border border-slate-800/80 bg-[#0D1628] px-3 py-2">
            <span className="text-[#A7B3C8]">Baggage Belt: </span>
            <strong className="font-mono-code text-[#F5F7FF]">{side.baggageBelt}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default function FlightDetail({
  flight,
  inbound,
  inboundLoading,
  refreshing,
  lastUpdated,
  isSaved,
  onToggleSave,
  onRefresh,
  onBack,
}) {
  if (!flight) return null;

  const theme = getStatusTheme(flight.status);
  const aircraftFields = [
    { label: 'Model', value: flight.aircraft?.model },
    { label: 'ICAO Type', value: flight.aircraft?.icao },
    { label: 'Registration', value: flight.aircraft?.registration },
    { label: 'Manufacturer', value: flight.aircraft?.manufacturer },
    { label: 'Built / Age', value: flight.aircraft?.built ? `${flight.aircraft.built}${flight.aircraft?.age ? ` (${flight.aircraft.age}y)` : ''}` : null },
    { label: 'ICAO24 Hex', value: flight.aircraft?.hex },
  ].filter((item) => item.value);

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#111D32] px-3.5 py-2 text-xs font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#111D32] px-3.5 py-2 text-xs font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8] disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-[#38BDF8]' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(flight)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              isSaved
                ? 'bg-[#38BDF8] text-[#080D1A]'
                : 'border border-slate-700/80 bg-[#111D32] text-[#F5F7FF] hover:border-[#38BDF8]/50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Flight'}</span>
          </button>
        </div>
      </div>

      {/* Hero Status Banner */}
      <section className={`rounded-2xl border p-5 shadow-xl ${theme.banner}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <AirlineBadge iata={flight.airline?.iata} name={flight.airline?.name} size="lg" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#A7B3C8]">
                {flight.airline?.name}
              </div>
              <h1 className="font-mono-code text-2xl font-extrabold tracking-tight text-[#F5F7FF] sm:text-3xl">
                {flight.flightNumber}
              </h1>
              <p className="mt-0.5 text-sm font-semibold text-[#F5F7FF]">
                {flight.departure?.city} ({flight.departure?.iata || '—'}) →{' '}
                {flight.arrival?.city} ({flight.arrival?.iata || '—'})
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <StatusBadge status={flight.status} delayMinutes={flight.delayMinutes} size="lg" />
            {flight.delayMinutes >= 5 && flight.status !== 'Cancelled' && (
              <span className="mt-1.5 text-xs font-semibold text-[#F59E0B]">
                Delayed by {flight.delayMinutes} min
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-[#A7B3C8]">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>
              Auto-refreshes every 2 min
              {lastUpdated ? ` • Last checked ${formatClockIst(lastUpdated)}` : ''}
            </span>
          </div>
          {flight.codeshare?.flightIata && (
            <span>
              Codeshare: <strong className="font-mono-code text-[#F5F7FF]">{flight.codeshare.flightIata}</strong>
            </span>
          )}
        </div>
      </section>

      {/* Visual Flight Timeline */}
      <FlightTimeline flight={flight} />

      {/* Interactive Leaflet Map */}
      <FlightMap flight={flight} heightClass="h-72 sm:h-80" />

      {/* Departure & Arrival Airport Details */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AirportSideCard
          title="Departure"
          icon={PlaneTakeoff}
          side={flight.departure}
          accentClass="text-[#38BDF8]"
        />
        <AirportSideCard
          title="Arrival"
          icon={PlaneLanding}
          side={flight.arrival}
          isArrival
          accentClass="text-[#22C55E]"
        />
      </div>

      {/* Aircraft Details Card */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <Plane className="h-4 w-4 text-[#38BDF8]" />
          <h2 className="text-sm font-bold text-[#F5F7FF]">Aircraft Information</h2>
        </div>

        {aircraftFields.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {aircraftFields.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-[#080D1A]/80 px-3 py-2.5"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                  {item.label}
                </div>
                <div className="mt-0.5 font-mono-code text-xs font-bold text-[#F5F7FF] sm:text-sm">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#A7B3C8]">
            Aircraft metadata (type, tail registration) has not been published for this flight yet.
          </p>
        )}
      </section>

      {/* Inbound Aircraft Check */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F5F7FF]">Inbound Aircraft Check</h2>
          <span className="text-[11px] text-[#A7B3C8]">Incoming aircraft leg</span>
        </div>

        {inboundLoading ? (
          <p className="text-xs text-[#A7B3C8]">Checking active inbound flight for this tail number...</p>
        ) : inbound?.available && inbound.previousFlight ? (
          <div
            className={`rounded-xl border p-3.5 ${
              inbound.previousFlight.isLate
                ? 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FDE68A]'
                : 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#BBF7D0]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {inbound.previousFlight.isLate ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
              )}
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="font-bold text-[#F5F7FF]">
                  Incoming {inbound.previousFlight.flightNumber} from{' '}
                  {inbound.previousFlight.fromCity} ({inbound.previousFlight.fromIata || '—'})
                </div>
                <p>
                  {inbound.previousFlight.isLate
                    ? `Arriving late by ${inbound.previousFlight.delayMinutes} min (expected ${formatIstTime(
                        inbound.previousFlight.latestArrivalUtc
                      )}).`
                    : `Operating on schedule (expected ${formatIstTime(
                        inbound.previousFlight.latestArrivalUtc
                      )}).`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#080D1A]/75 p-3.5 text-xs text-[#A7B3C8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <div>
              <p className="font-semibold text-[#F5F7FF]">Inbound aircraft leg unavailable</p>
              <p className="mt-0.5">
                {inbound?.reason ||
                  'No active airborne inbound leg reported for this aircraft right now.'}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
