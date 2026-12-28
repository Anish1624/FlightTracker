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
} from 'lucide-react';
import {
  formatIstTime,
  formatIstShortDate,
  formatClockIst,
  getStatusTheme,
} from '../utils/formatTime.js';

function SideCard({ title, icon: Icon, side, isArrival }) {
  const scheduled = formatIstTime(side?.scheduledUtc);
  const updatedIso = side?.actualUtc || side?.estimatedUtc;
  const updatedLabel = side?.actualUtc ? 'Actual' : 'Estimated';
  const updatedTime = formatIstTime(updatedIso);
  const hasChange = updatedIso && side?.scheduledUtc && updatedTime !== scheduled;
  const dateLabel = formatIstShortDate(side?.scheduledUtc);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
          <Icon className="h-4 w-4 text-indigo-600" />
          <span>{title}</span>
        </div>
        {dateLabel && (
          <span className="text-xs font-medium text-slate-400">{dateLabel}</span>
        )}
      </div>

      <div className="mb-3">
        <div className="text-lg font-bold text-slate-900">
          {side?.city || 'Unknown'}{' '}
          <span className="text-indigo-600">({side?.iata || '—'})</span>
        </div>
        <div className="text-xs text-slate-500">{side?.airportName}</div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
        <div>
          <div className="text-[11px] font-semibold uppercase text-slate-400">
            Scheduled
          </div>
          <div
            className={`text-base font-bold ${
              hasChange ? 'text-slate-400 line-through' : 'text-slate-900'
            }`}
          >
            {scheduled}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase text-slate-400">
            {updatedLabel}
          </div>
          <div
            className={`text-base font-bold ${
              hasChange ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {updatedTime}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-slate-100 px-3 py-2">
          <span className="text-slate-400">Terminal: </span>
          <span className="font-bold text-slate-800">{side?.terminal || 'TBA'}</span>
        </div>
        <div className="rounded-lg border border-slate-100 px-3 py-2">
          <span className="text-slate-400">Gate: </span>
          <span className="font-bold text-slate-800">{side?.gate || 'TBA'}</span>
        </div>
        {isArrival && side?.baggageBelt && (
          <div className="col-span-2 rounded-lg border border-slate-100 px-3 py-2">
            <span className="text-slate-400">Baggage Belt: </span>
            <span className="font-bold text-slate-800">{side.baggageBelt}</span>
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

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(flight)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-xs transition sm:text-sm ${
              isSaved
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Flight'}</span>
          </button>
        </div>
      </div>

      {/* Status Hero Banner */}
      <section className={`rounded-2xl border p-4 sm:p-5 ${theme.banner}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-75">
              {flight.airline?.name}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {flight.flightNumber}
            </h1>
            <p className="mt-0.5 text-sm font-semibold opacity-90">
              {flight.departure?.city} ({flight.departure?.iata || '—'}) →{' '}
              {flight.arrival?.city} ({flight.arrival?.iata || '—'})
            </p>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${theme.badge}`}
            >
              <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
              {flight.status}
            </span>
            {flight.status === 'Delayed' && flight.delayMinutes > 0 && (
              <div className="mt-1.5 text-xs font-bold">
                Delayed by {flight.delayMinutes} min
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 text-xs opacity-80">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>
              Auto-refreshes every 2 min
              {lastUpdated ? ` • Updated ${formatClockIst(lastUpdated)}` : ''}
            </span>
          </div>
          {flight.aircraft?.model && (
            <span>
              Aircraft: <strong>{flight.aircraft.model}</strong>
              {flight.aircraft.registration ? ` (${flight.aircraft.registration})` : ''}
            </span>
          )}
        </div>
      </section>

      {/* Departure & Arrival Details */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SideCard title="Departure" icon={PlaneTakeoff} side={flight.departure} />
        <SideCard title="Arrival" icon={PlaneLanding} side={flight.arrival} isArrival />
      </div>

      {/* Inbound Aircraft Check */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Inbound Aircraft Check
          </h2>
          <span className="text-[11px] font-medium text-slate-400">
            Where is this plane coming from?
          </span>
        </div>

        {inboundLoading ? (
          <p className="text-xs text-slate-500">Checking previous leg for this aircraft...</p>
        ) : inbound?.available && inbound.previousFlight ? (
          <div
            className={`rounded-xl border p-3.5 ${
              inbound.previousFlight.isLate
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {inbound.previousFlight.isLate ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              )}
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="font-bold">
                  Incoming flight {inbound.previousFlight.flightNumber} from{' '}
                  {inbound.previousFlight.fromCity} ({inbound.previousFlight.fromIata || '—'})
                </div>
                <p>
                  {inbound.previousFlight.isLate
                    ? `Arriving late by ${inbound.previousFlight.delayMinutes} min (expected ${formatIstTime(
                        inbound.previousFlight.latestArrivalUtc
                      )}). Delays often ripple into your departure.`
                    : `Operating on time (expected ${formatIstTime(
                        inbound.previousFlight.latestArrivalUtc
                      )}).`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-medium text-slate-700">
                Inbound aircraft leg unavailable right now
              </p>
              <p className="mt-0.5 text-slate-500">
                {inbound?.reason ||
                  'The airline has not published an active inbound leg for this aircraft yet.'}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
