import { getAirportFallback, getAirlineFallback } from './airports.js';

const DELAY_THRESHOLD_MINUTES = 5;

/**
 * Convert an AirLabs Unix timestamp (seconds) or "YYYY-MM-DD HH:mm" UTC string
 * into a standard ISO-8601 UTC string (e.g. "2026-12-08T09:00:00.000Z").
 */
export function toIsoUtc(unixSeconds, utcText) {
  if (typeof unixSeconds === 'number' && Number.isFinite(unixSeconds) && unixSeconds > 0) {
    return new Date(unixSeconds * 1000).toISOString();
  }
  if (typeof utcText === 'string' && utcText.trim()) {
    const trimmed = utcText.trim();
    // AirLabs uses "YYYY-MM-DD HH:mm" without "T" or "Z"
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(trimmed)) {
      return `${trimmed.replace(' ', 'T')}:00.000Z`;
    }
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return null;
}

/**
 * Compute whole minutes between two ISO timestamps (b - a).
 */
function diffMinutes(scheduledIso, updatedIso) {
  if (!scheduledIso || !updatedIso) return 0;
  const a = Date.parse(scheduledIso);
  const b = Date.parse(updatedIso);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  const mins = Math.round((b - a) / 60000);
  return mins > 0 ? mins : 0;
}

/**
 * Map AirLabs status ("scheduled", "active", "en-route", "landed", "cancelled")
 * plus delay minutes into our 5 UI statuses:
 * "On Time" | "Delayed" | "Cancelled" | "Departed" | "Landed"
 */
function mapStatus(rawStatus, delayMinutes) {
  const s = String(rawStatus || '').toLowerCase();

  if (s.includes('cancel') || s.includes('divert')) {
    return 'Cancelled';
  }
  if (s.includes('land') || s.includes('arriv')) {
    return 'Landed';
  }
  if (s === 'active' || s.includes('en-route') || s.includes('depart')) {
    return 'Departed';
  }
  if (s.includes('delay') || delayMinutes >= DELAY_THRESHOLD_MINUTES) {
    return 'Delayed';
  }
  return 'On Time';
}

/**
 * Add a space between airline code and digits if compact (e.g. "6E2045" -> "6E 2045").
 */
function formatDisplayNumber(iata, rawNum) {
  const clean = String(iata || rawNum || '').trim().toUpperCase();
  const match = clean.match(/^([A-Z0-9]{2})(\d+[A-Z]?)$/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return clean || 'Unknown';
}

/**
 * Convert an AirLabs /flight or /schedules item into our clean, crash-proof JSON shape.
 */
export function formatFlight(raw) {
  const compact = String(
    raw?.flight_iata ||
      `${raw?.airline_iata || ''}${raw?.flight_number || ''}` ||
      ''
  )
    .replace(/[\s-]+/g, '')
    .toUpperCase();

  const airlineIata = (raw?.airline_iata || compact.slice(0, 2) || '').toUpperCase() || null;
  const airlineName = raw?.airline_name || getAirlineFallback(airlineIata) || 'Unknown Airline';

  const depIata = String(raw?.dep_iata || '').toUpperCase() || null;
  const arrIata = String(raw?.arr_iata || '').toUpperCase() || null;
  const depFallback = getAirportFallback(depIata);
  const arrFallback = getAirportFallback(arrIata);

  const depScheduledUtc = toIsoUtc(raw?.dep_time_ts, raw?.dep_time_utc);
  const depEstimatedUtc = toIsoUtc(raw?.dep_estimated_ts, raw?.dep_estimated_utc) || depScheduledUtc;
  const depActualUtc = toIsoUtc(raw?.dep_actual_ts, raw?.dep_actual_utc);

  const arrScheduledUtc = toIsoUtc(raw?.arr_time_ts, raw?.arr_time_utc);
  const arrEstimatedUtc = toIsoUtc(raw?.arr_estimated_ts, raw?.arr_estimated_utc) || arrScheduledUtc;
  const arrActualUtc = toIsoUtc(raw?.arr_actual_ts, raw?.arr_actual_utc);

  const computedDepDelay = diffMinutes(depScheduledUtc, depActualUtc || depEstimatedUtc);
  const computedArrDelay = diffMinutes(arrScheduledUtc, arrActualUtc || arrEstimatedUtc);

  const apiDepDelay = Number(raw?.dep_delayed) || 0;
  const apiArrDelay = Number(raw?.arr_delayed) || 0;
  const apiOverallDelay = Number(raw?.delayed) || 0;

  const rawStatus = raw?.status || 'scheduled';
  const bestDepDelay = Math.max(computedDepDelay, apiDepDelay, apiOverallDelay, 0);
  const bestArrDelay = Math.max(computedArrDelay, apiArrDelay, apiOverallDelay, 0);

  const status = mapStatus(rawStatus, bestDepDelay);
  const delayMinutes = status === 'Landed' ? bestArrDelay : bestDepDelay;

  const dateTag = (depScheduledUtc || '').slice(0, 10) || 'today';

  return {
    id: `${compact || 'FLT'}_${dateTag}_${depIata || 'XXX'}_${arrIata || 'XXX'}`,
    flightNumber: formatDisplayNumber(compact, raw?.flight_number),
    flightNumberCompact: compact || 'UNKNOWN',
    airline: {
      name: airlineName,
      iata: airlineIata,
    },
    status,
    rawStatus,
    delayMinutes,
    departure: {
      iata: depIata,
      city: raw?.dep_city || depFallback?.city || depIata || 'Unknown',
      airportName: raw?.dep_name || depFallback?.name || 'Airport details unavailable',
      scheduledUtc: depScheduledUtc,
      estimatedUtc: depEstimatedUtc,
      actualUtc: depActualUtc,
      terminal: raw?.dep_terminal || null,
      gate: raw?.dep_gate || null,
      baggageBelt: null,
    },
    arrival: {
      iata: arrIata,
      city: raw?.arr_city || arrFallback?.city || arrIata || 'Unknown',
      airportName: raw?.arr_name || arrFallback?.name || 'Airport details unavailable',
      scheduledUtc: arrScheduledUtc,
      estimatedUtc: arrEstimatedUtc,
      actualUtc: arrActualUtc,
      terminal: raw?.arr_terminal || null,
      gate: raw?.arr_gate || null,
      baggageBelt: raw?.arr_baggage || null,
    },
    aircraft: {
      model: raw?.aircraft_icao || null,
      registration: raw?.reg_number || null,
    },
  };
}
