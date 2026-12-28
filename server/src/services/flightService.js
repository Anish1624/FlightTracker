import { config } from '../config/config.js';
import { getCached, setCached } from '../utils/cache.js';
import { formatFlight } from '../utils/formatFlight.js';
import { getDemoFlights, getDemoFlightsForRoute, getDemoInboundFlight } from '../utils/demoData.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Get today's date string (YYYY-MM-DD) in Indian Standard Time (IST).
 */
function getTodayIst() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Convert a UTC ISO timestamp into a YYYY-MM-DD date in IST.
 */
function toIstDate(isoUtc) {
  if (!isoUtc) return null;
  const ms = Date.parse(isoUtc);
  if (Number.isNaN(ms)) return null;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ms));
}

/**
 * Call AirLabs API v9 safely with timeout and clear error mapping.
 */
async function fetchAirLabs(endpoint, queryParams = {}) {
  if (!config.airlabsApiKey || config.airlabsApiKey === 'your_airlabs_api_key_here') {
    throw new AppError(
      503,
      'API_KEY_MISSING',
      'AirLabs API key is not set yet. Add AIRLABS_API_KEY to server/.env (or set DEMO_MODE=true to test with sample flights).'
    );
  }

  const params = new URLSearchParams({
    ...queryParams,
    api_key: config.airlabsApiKey,
  });

  const url = `${config.airlabsBaseUrl}/${endpoint}?${params.toString()}`;

  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new AppError(
      503,
      'NETWORK_ERROR',
      'Could not reach AirLabs. Please check your internet connection and try again.'
    );
  }

  if (response.status === 429) {
    throw new AppError(
      429,
      'RATE_LIMIT',
      'AirLabs API limit reached. Please wait a bit or check your monthly 1,000-request quota.'
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new AppError(
      502,
      'API_KEY_INVALID',
      'Your AirLabs API key was rejected. Please double-check AIRLABS_API_KEY in server/.env.'
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AppError(502, 'UPSTREAM_ERROR', 'Received an unreadable response from AirLabs.');
  }

  // AirLabs often returns HTTP 200 with an { error: { code, message } } body
  if (data?.error) {
    const code = String(data.error.code || '').toLowerCase();
    const msg = data.error.message || 'AirLabs returned an error.';

    if (code.includes('not_found')) {
      return null;
    }
    if (code.includes('limit')) {
      throw new AppError(429, 'RATE_LIMIT', 'AirLabs monthly/hourly request limit reached. Please try again later.');
    }
    if (code.includes('key')) {
      throw new AppError(502, 'API_KEY_INVALID', `AirLabs API key error: ${msg}`);
    }
    throw new AppError(502, 'UPSTREAM_ERROR', msg);
  }

  if (!response.ok) {
    throw new AppError(502, 'UPSTREAM_ERROR', `AirLabs returned status ${response.status}.`);
  }

  return data?.response ?? null;
}

/**
 * 1. Search by Flight Number (e.g. "6E 2045") and date ("YYYY-MM-DD").
 */
export async function searchByFlightNumber(flightInput, date) {
  const compact = String(flightInput || '').replace(/[\s-]+/g, '').toUpperCase();
  const cacheKey = `num:${compact}:${date}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  let rawList = [];

  if (config.demoMode) {
    rawList = getDemoFlights(date).filter(
      (f) => f.flight_iata.replace(/[\s-]+/g, '').toUpperCase() === compact
    );
  } else {
    // Try /flight first for richest live details (delays, estimated/actual times, tail number)
    const liveFlight = await fetchAirLabs('flight', { flight_iata: compact });
    if (liveFlight && !Array.isArray(liveFlight)) {
      rawList = [liveFlight];
    } else if (Array.isArray(liveFlight) && liveFlight.length > 0) {
      rawList = liveFlight;
    } else {
      // Fallback to /schedules if the flight isn't active on /flight yet
      const sched = await fetchAirLabs('schedules', { flight_iata: compact, limit: '10' });
      rawList = Array.isArray(sched) ? sched : [];
    }
  }

  let flights = rawList.map(formatFlight);

  // Filter to the requested IST date when departure date is known
  const todayIst = getTodayIst();
  if (flights.length > 0) {
    const sameDate = flights.filter((f) => {
      const istDate = toIstDate(f.departure.scheduledUtc);
      return !istDate || istDate === date;
    });
    flights = sameDate;
  }

  const note =
    !config.demoMode && date !== todayIst && flights.length === 0
      ? 'AirLabs free tier only provides live flight status for today (up to ~10 hours ahead).'
      : null;

  const result = { flights, isDemo: config.demoMode, cached: false, note };
  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}

/**
 * 2. Search by Route (fromIata -> toIata) for a date ("YYYY-MM-DD").
 */
export async function searchByRoute(fromInput, toInput, date) {
  const from = String(fromInput || '').trim().toUpperCase();
  const to = String(toInput || '').trim().toUpperCase();
  const cacheKey = `route:${from}:${to}:${date}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  let rawList = [];

  if (config.demoMode) {
    rawList = getDemoFlightsForRoute(from, to, date);
  } else {
    // AirLabs /schedules supports dep_iata + arr_iata directly in 1 request (max 50 on free key)
    const sched = await fetchAirLabs('schedules', {
      dep_iata: from,
      arr_iata: to,
      limit: '50',
    });
    rawList = Array.isArray(sched) ? sched : [];
  }

  // Deduplicate codeshares / duplicates by flight number + scheduled time
  const seen = new Set();
  const flights = [];

  for (const item of rawList) {
    const formatted = formatFlight(item);
    const istDate = toIstDate(formatted.departure.scheduledUtc);
    if (istDate && istDate !== date) continue;

    const key = `${formatted.flightNumberCompact}_${formatted.departure.scheduledUtc}`;
    if (!seen.has(key)) {
      seen.add(key);
      flights.push(formatted);
    }
  }

  flights.sort((a, b) => {
    const tA = Date.parse(a.departure.scheduledUtc || '') || 0;
    const tB = Date.parse(b.departure.scheduledUtc || '') || 0;
    return tA - tB;
  });

  const todayIst = getTodayIst();
  const note =
    !config.demoMode && date !== todayIst && flights.length === 0
      ? 'AirLabs free tier only shows today’s live schedules (up to ~10 hours ahead).'
      : null;

  const result = { flights, isDemo: config.demoMode, cached: false, note };
  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}

/**
 * 3. Inbound Aircraft Check using AirLabs /flights?reg_number=...
 * Note: AirLabs free tier only shows an aircraft's *currently airborne* flight,
 * not completed earlier flights from earlier in the day.
 */
export async function checkInboundAircraft(regInput, airportIata, date) {
  const reg = String(regInput || '').trim().toUpperCase();
  const airport = String(airportIata || '').trim().toUpperCase();

  if (!reg) {
    return {
      available: false,
      registration: null,
      reason: 'Airline has not published the aircraft tail number (reg_number) for this flight yet.',
    };
  }

  const cacheKey = `inbound:${reg}:${airport}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  let matchRaw = null;

  if (config.demoMode) {
    matchRaw = getDemoInboundFlight(reg, airport, date || getTodayIst());
  } else {
    const liveFlights = await fetchAirLabs('flights', { reg_number: reg });
    if (Array.isArray(liveFlights)) {
      matchRaw = liveFlights.find((f) => String(f?.arr_iata || '').toUpperCase() === airport) || null;
    }
  }

  let result;
  if (matchRaw) {
    const formatted = formatFlight(matchRaw);
    result = {
      available: true,
      registration: reg,
      isDemo: config.demoMode,
      cached: false,
      previousFlight: {
        flightNumber: formatted.flightNumber,
        fromIata: formatted.departure.iata,
        fromCity: formatted.departure.city,
        scheduledArrivalUtc: formatted.arrival.scheduledUtc,
        latestArrivalUtc: formatted.arrival.actualUtc || formatted.arrival.estimatedUtc,
        status: formatted.status,
        delayMinutes: formatted.delayMinutes,
        isLate: formatted.delayMinutes >= 5 || formatted.status === 'Delayed',
      },
    };
  } else {
    result = {
      available: false,
      registration: reg,
      isDemo: config.demoMode,
      cached: false,
      reason: `Aircraft ${reg} is not currently tracked on an inbound leg to ${airport} (AirLabs free tier only tracks active airborne flights, not completed past legs).`,
    };
  }

  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}
