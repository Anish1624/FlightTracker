import { Bookmark, Trash2, ChevronRight, Plane } from 'lucide-react';
import AirlineBadge from './AirlineBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatIstTime, formatIstShortDate } from '../utils/formatTime.js';

export default function MyFlights({ flights, onSelectFlight, onRemoveFlight }) {
  if (!flights || flights.length === 0) {
    return (
      <div className="glass-panel rounded-2xl border-dashed border-slate-700 p-10 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#38BDF8]/30 bg-[#0D1628] text-[#38BDF8]">
          <Bookmark className="h-6 w-6" />
        </div>
        <h2 className="text-base font-bold text-[#F5F7FF]">No saved flights yet</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-xs text-[#A7B3C8] sm:text-sm">
          Search for any flight by route, flight number, or airport and tap the bookmark icon to keep it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {flights.map((flight) => {
        const depTime = formatIstTime(
          flight.departure?.actualUtc || flight.departure?.estimatedUtc || flight.departure?.scheduledUtc,
          false
        );
        const dateLabel = formatIstShortDate(flight.departure?.scheduledUtc) || flight.savedDate;

        return (
          <article
            key={flight.id}
            className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-[#38BDF8]/45"
          >
            <button
              type="button"
              onClick={() => onSelectFlight(flight)}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus:outline-none"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <AirlineBadge iata={flight.airline?.iata} name={flight.airline?.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono-code text-sm font-bold text-[#F5F7FF]">
                      {flight.flightNumber}
                    </span>
                    <span className="text-xs text-[#A7B3C8]">{flight.airline?.name}</span>
                    <StatusBadge status={flight.status} delayMinutes={flight.delayMinutes} />
                  </div>

                  <div className="flex items-center gap-2 text-sm font-bold text-[#F5F7FF]">
                    <span className="truncate">
                      {flight.departure?.city} ({flight.departure?.iata || '—'})
                    </span>
                    <Plane className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                    <span className="truncate">
                      {flight.arrival?.city} ({flight.arrival?.iata || '—'})
                    </span>
                  </div>

                  <div className="mt-0.5 font-mono-code text-xs text-[#A7B3C8]">
                    {dateLabel ? `${dateLabel} • ` : ''}Departs {depTime} IST
                  </div>
                </div>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-[#A7B3C8]" />
            </button>

            <button
              type="button"
              onClick={() => onRemoveFlight(flight.id)}
              aria-label={`Remove ${flight.flightNumber}`}
              title={`Remove ${flight.flightNumber}`}
              className="shrink-0 rounded-xl border border-slate-700/70 bg-[#0D1628] p-2 text-[#A7B3C8] transition hover:border-[#EF4444]/50 hover:bg-[#EF4444]/10 hover:text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </article>
        );
      })}
    </div>
  );
}
