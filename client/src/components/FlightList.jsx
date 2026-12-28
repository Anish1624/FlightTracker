import { Bookmark, ChevronRight, Plane } from 'lucide-react';
import { formatIstTime, getStatusTheme } from '../utils/formatTime.js';

export default function FlightList({
  flights,
  onSelectFlight,
  isFlightSaved,
  onToggleSave,
}) {
  if (!flights || flights.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-slate-700">
          {flights.length} {flights.length === 1 ? 'Flight' : 'Flights'} Found
        </h2>
        <span className="text-xs text-slate-500">Tap a flight for live details</span>
      </div>

      {flights.map((flight) => {
        const theme = getStatusTheme(flight.status);
        const saved = isFlightSaved(flight.id);
        const depTime = formatIstTime(
          flight.departure?.actualUtc || flight.departure?.estimatedUtc || flight.departure?.scheduledUtc,
          false
        );
        const arrTime = formatIstTime(
          flight.arrival?.actualUtc || flight.arrival?.estimatedUtc || flight.arrival?.scheduledUtc,
          false
        );

        return (
          <article
            key={flight.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            {/* Top row: Airline + Flight number + Status badge + Bookmark (sibling buttons, never nested) */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                  {flight.flightNumber}
                </span>
                <span className="truncate text-sm font-semibold text-slate-700">
                  {flight.airline?.name}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${theme.badge}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                  {flight.status}
                  {flight.status === 'Delayed' && flight.delayMinutes > 0
                    ? ` (+${flight.delayMinutes}m)`
                    : ''}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleSave(flight)}
                  aria-label={saved ? 'Remove from My Flights' : 'Save to My Flights'}
                  title={saved ? 'Saved in My Flights' : 'Save to My Flights'}
                  className={`rounded-lg p-1.5 transition ${
                    saved
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Clickable body for opening flight details */}
            <button
              type="button"
              onClick={() => onSelectFlight(flight)}
              className="block w-full text-left focus:outline-none"
            >
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <div className="text-xl font-bold text-slate-900">
                    {depTime} <span className="text-xs font-medium text-slate-500">IST</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {flight.departure?.city} ({flight.departure?.iata || '—'})
                  </div>
                  {flight.departure?.terminal && (
                    <div className="text-[11px] text-slate-400">
                      Terminal {flight.departure.terminal}
                      {flight.departure?.gate ? ` • Gate ${flight.departure.gate}` : ''}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center px-1 text-slate-400">
                  <Plane className="h-4 w-4" />
                  <div className="mt-1 h-px w-10 bg-slate-200 sm:w-16" />
                </div>

                <div className="text-right">
                  <div className="text-xl font-bold text-slate-900">
                    {arrTime} <span className="text-xs font-medium text-slate-500">IST</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {flight.arrival?.city} ({flight.arrival?.iata || '—'})
                  </div>
                  {flight.arrival?.terminal && (
                    <div className="text-[11px] text-slate-400">
                      Terminal {flight.arrival.terminal}
                      {flight.arrival?.gate ? ` • Gate ${flight.arrival.gate}` : ''}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-2 text-xs font-semibold text-indigo-600">
                <span>View details &amp; inbound check</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>
          </article>
        );
      })}
    </div>
  );
}
