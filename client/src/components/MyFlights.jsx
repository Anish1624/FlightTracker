import { Bookmark, Trash2, ChevronRight, Plane } from 'lucide-react';
import { formatIstTime, formatIstShortDate, getStatusTheme } from '../utils/formatTime.js';

export default function MyFlights({ flights, onSelectFlight, onRemoveFlight }) {
  if (!flights || flights.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Bookmark className="h-6 w-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">No saved flights yet</h2>
        <p className="mt-1 text-sm text-slate-500">
          Search for a flight and tap the bookmark icon to keep it handy here before you head to the airport.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {flights.map((flight) => {
        const theme = getStatusTheme(flight.status);
        const depTime = formatIstTime(
          flight.departure?.actualUtc || flight.departure?.estimatedUtc || flight.departure?.scheduledUtc,
          false
        );
        const dateLabel = formatIstShortDate(flight.departure?.scheduledUtc) || flight.savedDate;

        return (
          <article
            key={flight.id}
            className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => onSelectFlight(flight)}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus:outline-none"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                    {flight.flightNumber}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    {flight.airline?.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${theme.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                    {flight.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="truncate">
                    {flight.departure?.city} ({flight.departure?.iata || '—'})
                  </span>
                  <Plane className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {flight.arrival?.city} ({flight.arrival?.iata || '—'})
                  </span>
                </div>

                <div className="mt-0.5 text-xs text-slate-500">
                  {dateLabel ? `${dateLabel} • ` : ''}Departs {depTime} IST
                </div>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onRemoveFlight(flight.id)}
              aria-label={`Remove ${flight.flightNumber}`}
              title={`Remove ${flight.flightNumber}`}
              className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </article>
        );
      })}
    </div>
  );
}
