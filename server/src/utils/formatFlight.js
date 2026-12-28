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
 * Compute flight duration in minutes from API field or scheduled timestamps.
 */
function computeDurationMinutes(rawDuration, depScheduledUtc, arrScheduledUtc) {
  const apiDuration = Number(rawDuration);
  if (Number.isFinite(apiDuration) && apiDuration > 0) {
    return Math.round(apiDuration);
  }
  if (depScheduledUtc && arrScheduledUtc) {
    const mins = diffMinutes(depScheduledUtc, arrScheduledUtc);
    if (mins > 0) return mins;
  }
  return null;
}

/**
 * Map AirLabs status ("scheduled", "boarding", "active", "en-route", "landed", "cancelled")
 * plus actual times and delay minutes into canonical UI statuses:
 * "Scheduled" | "Boarding" | "Departed" | "In Air" | "Landed" | "Delayed" | "Cancelled"
 */
function mapStatus(rawStatus, delayMinutes, hasCoords, hasDepActual, hasArrActual) {
  const s = String(rawStatus || '').toLowerCase();

  if (s.includes('cancel') || s.includes('divert')) {
    return 'Cancelled';
  }
  if (s.includes('land') || s.includes('arriv') || hasArrActual) {
    return 'Landed';
  }
  if (s.includes('en-route') || s.includes('enroute') || (s === 'active' && hasCoords)) {
    return 'In Air';
  }
  if (s === 'active' || s.includes('depart') || hasDepActual) {
    return 'Departed';
  }
  if (s.includes('board')) {
    return 'Boarding';
  }
  if (s.includes('delay') || delayMinutes >= DELAY_THRESHOLD_MINUTES) {
    return 'Delayed';
  }
  return 'Scheduled';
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
 * Convert an AirLabs /flight, /flights, or /schedules item into our normalized JSON shape.
 * Never fabricates missing fields; returns null when AirLabs omits a value.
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
  const airlineName = raw?.airline_name || getAirlineFallback(airlineIata) || (airlineIata ? `${airlineIata} Airlines` : 'Unknown Airline');

  const depIata = String(raw?.dep_iata || '').toUpperCase() || null;
  const arrIata = String(raw?.arr_iata || '').toUpperCase() || null;
  const depFallback = getAirportFallback(depIata);
  const arrFallback = getAirportFallback(arrIata);

  const depScheduledUtc = toIsoUtc(raw?.dep_time_ts, raw?.dep_time_utc);
  const depEstimatedUtc = toIsoUtc(raw?.dep_estimated_ts, raw?.dep_estimated_utc);
  const depActualUtc = toIsoUtc(raw?.dep_actual_ts, raw?.dep_actual_utc);

  const arrScheduledUtc = toIsoUtc(raw?.arr_time_ts, raw?.arr_time_utc);
  const arrEstimatedUtc = toIsoUtc(raw?.arr_estimated_ts, raw?.arr_estimated_utc);
  const arrActualUtc = toIsoUtc(raw?.arr_actual_ts, raw?.arr_actual_utc);

  const computedDepDelay = diffMinutes(depScheduledUtc, depActualUtc || depEstimatedUtc);
  const computedArrDelay = diffMinutes(arrScheduledUtc, arrActualUtc || arrEstimatedUtc);

  const apiDepDelay = Number(raw?.dep_delayed) || 0;
  const apiArrDelay = Number(raw?.arr_delayed) || 0;
  const apiOverallDelay = Number(raw?.delayed) || 0;

  const rawStatus = raw?.status || 'scheduled';
  const bestDepDelay = Math.max(computedDepDelay, apiDepDelay, apiOverallDelay, 0);
  const bestArrDelay = Math.max(computedArrDelay, apiArrDelay, apiOverallDelay, 0);

  const lat = raw?.lat !== undefined && raw?.lat !== null ? Number(raw.lat) : null;
  const lng = raw?.lng !== undefined && raw?.lng !== null ? Number(raw.lng) : null;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const status = mapStatus(
    rawStatus,
    bestDepDelay,
    hasCoords,
    Boolean(depActualUtc),
    Boolean(arrActualUtc)
  );
  const delayMinutes = status === 'Landed' ? bestArrDelay : bestDepDelay;

  const dateTag = (depScheduledUtc || arrScheduledUtc || '').slice(0, 10) || 'today';
  const durationMinutes = computeDurationMinutes(raw?.duration, depScheduledUtc, arrScheduledUtc);

  const hasAircraftInfo = Boolean(
    raw?.aircraft_icao ||
      raw?.model ||
      raw?.manufacturer ||
      raw?.reg_number ||
      raw?.hex
  );

  return {
    id: `${compact || 'FLT'}_${dateTag}_${depIata || 'XXX'}_${arrIata || 'XXX'}`,
    flightNumber: formatDisplayNumber(compact, raw?.flight_number),
    flightNumberCompact: compact || 'UNKNOWN',
    airline: {
      name: airlineName,
      iata: airlineIata,
      icao: raw?.airline_icao || null,
    },
    status,
    rawStatus,
    delayMinutes,
    durationMinutes,
    progressPercent: Number.isFinite(Number(raw?.percent)) ? Number(raw.percent) : null,
    etaMinutes: Number.isFinite(Number(raw?.eta)) ? Number(raw.eta) : null,
    updatedUtc: toIsoUtc(raw?.updated, raw?.utc),
    codeshare: raw?.cs_flight_iata
      ? {
          airlineIata: raw.cs_airline_iata || null,
          flightIata: raw.cs_flight_iata,
        }
      : null,
    departure: {
      iata: depIata,
      icao: raw?.dep_icao || depFallback?.icao || null,
      city: raw?.dep_city || depFallback?.city || depIata || 'Unknown',
      country: raw?.dep_country || depFallback?.country || null,
      airportName: raw?.dep_name || depFallback?.name || (depIata ? `${depIata} Airport` : 'Airport details unavailable'),
      lat: depFallback?.lat ?? null,
      lng: depFallback?.lng ?? null,
      scheduledUtc: depScheduledUtc,
      estimatedUtc: depEstimatedUtc,
      actualUtc: depActualUtc,
      terminal: raw?.dep_terminal || null,
      gate: raw?.dep_gate || null,
      baggageBelt: null,
    },
    arrival: {
      iata: arrIata,
      icao: raw?.arr_icao || arrFallback?.icao || null,
      city: raw?.arr_city || arrFallback?.city || arrIata || 'Unknown',
      country: raw?.arr_country || arrFallback?.country || null,
      airportName: raw?.arr_name || arrFallback?.name || (arrIata ? `${arrIata} Airport` : 'Airport details unavailable'),
      lat: arrFallback?.lat ?? null,
      lng: arrFallback?.lng ?? null,
      scheduledUtc: arrScheduledUtc,
      estimatedUtc: arrEstimatedUtc,
      actualUtc: arrActualUtc,
      terminal: raw?.arr_terminal || null,
      gate: raw?.arr_gate || null,
      baggageBelt: raw?.arr_baggage || null,
    },
    aircraft: hasAircraftInfo
      ? {
          icao: raw?.aircraft_icao || null,
          model: raw?.model || raw?.aircraft_icao || null,
          manufacturer: raw?.manufacturer || null,
          registration: raw?.reg_number || null,
          hex: raw?.hex || null,
          age: raw?.age ?? null,
          built: raw?.built ?? null,
          engine: raw?.engine || null,
          engineCount: raw?.engine_count ?? null,
        }
      : {
          icao: null,
          model: null,
          manufacturer: null,
          registration: null,
          hex: null,
          age: null,
          built: null,
          engine: null,
          engineCount: null,
        },
    live: hasCoords
      ? {
          lat,
          lng,
          alt: Number.isFinite(Number(raw?.alt)) ? Number(raw.alt) : null,
          speed: Number.isFinite(Number(raw?.speed)) ? Number(raw.speed) : null,
          dir: Number.isFinite(Number(raw?.dir)) ? Number(raw.dir) : null,
          vSpeed: Number.isFinite(Number(raw?.v_speed)) ? Number(raw.v_speed) : null,
          updatedUtc: toIsoUtc(raw?.updated, null),
        }
      : null,
  };
}
