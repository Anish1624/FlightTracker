import axios from 'axios';
import { config } from '../config/config.js';
import { getCached, setCached } from '../utils/cache.js';
import { formatFlight } from '../utils/formatFlight.js';
import { getAirportFallback } from '../utils/airports.js';
import {
  getDemoFlights,
  getDemoFlightsForRoute,
  getDemoInboundFlight,
  getDemoAirportBoard,
} from '../utils/demoData.js';
import { AppError } from '../middleware/errorHandler.js';

const AIRPORT_CACHE_TTL_SECONDS = 24 * 60 * 60; // 24 hours for static airport metadata

const airlabsClient = axios.create({
  baseURL: config.airlabsBaseUrl,
  timeout: 12000,
});

// In-flight request deduplication so concurrent identical AirLabs queries share one Axios call
const inFlightRequests = new Map();

/**
 * Get today's date string (YYYY-MM-DD) in Indian Standard Time (IST).
 */
export function getTodayIst() {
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

function formatIstClockShort(isoUtc) {
  if (!isoUtc) return '';
  const ms = Date.parse(isoUtc);
  if (Number.isNaN(ms)) return '';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ms)) + ' IST'
  );
}

/**
 * Call AirLabs API v9 safely via Axios with request deduplication and clear error mapping.
 */
async function fetchAirLabs(endpoint, queryParams = {}) {
  if (!config.airlabsApiKey || config.airlabsApiKey === 'your_airlabs_api_key_here') {
    throw new AppError(
      503,
      'API_KEY_MISSING',
      'AirLabs API key is not configured. Add AIRLABS_API_KEY to server/.env (or set DEMO_MODE=true for sample data).'
    );
  }

  const sortedEntries = Object.entries(queryParams)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  const dedupeKey = `${endpoint}?${new URLSearchParams(sortedEntries).toString()}`;

  if (inFlightRequests.has(dedupeKey)) {
    return inFlightRequests.get(dedupeKey);
  }

  const promise = (async () => {
    let axiosRes;
    try {
      axiosRes = await airlabsClient.get(`/${endpoint}`, {
        params: {
          ...Object.fromEntries(sortedEntries),
          api_key: config.airlabsApiKey,
        },
        validateStatus: () => true,
      });
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        throw new AppError(
          504,
          'UPSTREAM_TIMEOUT',
          'AirLabs took too long to respond. Please try again in a moment.'
        );
      }
      throw new AppError(
        503,
        'NETWORK_ERROR',
        'Could not reach AirLabs. Please check your internet connection and try again.'
      );
    }

    const { status, data } = axiosRes;

    if (status === 429) {
      throw new AppError(
        429,
        'RATE_LIMIT',
        'AirLabs API rate limit reached. Please wait a moment before retrying.'
      );
    }

    if (status === 401 || status === 403) {
      throw new AppError(
        502,
        'API_KEY_INVALID',
        'AirLabs rejected the configured API key. Please verify AIRLABS_API_KEY in server/.env.'
      );
    }

    if (!data || typeof data !== 'object') {
      throw new AppError(502, 'UPSTREAM_ERROR', 'Received an unreadable response from AirLabs.');
    }

    // AirLabs often returns HTTP 200 with an { error: { code, message } } payload
    if (data.error) {
      const code = String(data.error.code || '').toLowerCase();
      const msg = data.error.message || 'AirLabs returned an error.';

      if (code.includes('not_found')) {
        return null;
      }
      if (code.includes('limit') || code.includes('exceeded')) {
        throw new AppError(
          429,
          'RATE_LIMIT',
          'AirLabs monthly/hourly request limit reached. Please try again later.'
        );
      }
      if (code.includes('key')) {
        throw new AppError(502, 'API_KEY_INVALID', `AirLabs API key error: ${msg}`);
      }
      throw new AppError(502, 'UPSTREAM_ERROR', msg);
    }

    if (status < 200 || status >= 300) {
      throw new AppError(502, 'UPSTREAM_ERROR', `AirLabs returned status ${status}.`);
    }

    return data.response ?? null;
  })();

  inFlightRequests.set(dedupeKey, promise);
  try {
    return await promise;
  } finally {
    inFlightRequests.delete(dedupeKey);
  }
}

/**
 * Look up airport metadata by 3-letter IATA code (cached 24h).
 */
export async function getAirportDetails(codeInput) {
  const code = String(codeInput || '').trim().toUpperCase();
  const cacheKey = `airport:${code}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const fallback = getAirportFallback(code);
  let apiAirport = null;

  if (!config.demoMode) {
    const response = await fetchAirLabs('airports', { iata_code: code });
    if (Array.isArray(response) && response.length > 0) {
      apiAirport = response[0];
    } else if (response && !Array.isArray(response) && response.iata_code) {
      apiAirport = response;
    }
  }

  if (!apiAirport && !fallback) {
    throw new AppError(
      404,
      'AIRPORT_NOT_FOUND',
      `Airport code "${code}" was not found. Please check the 3-letter IATA code (e.g. HYD, DEL, BOM).`
    );
  }

  const countryCode = apiAirport?.country_code || null;
  const countryDisplay =
    fallback?.country ||
    (countryCode === 'IN' ? 'India' : countryCode) ||
    null;

  const airport = {
    iata: apiAirport?.iata_code || fallback?.iata || code,
    icao: apiAirport?.icao_code || fallback?.icao || null,
    name: apiAirport?.name || fallback?.name || `${code} Airport`,
    city: fallback?.city || null,
    country: countryDisplay,
    countryCode,
    lat: Number.isFinite(Number(apiAirport?.lat)) ? Number(apiAirport.lat) : fallback?.lat ?? null,
    lng: Number.isFinite(Number(apiAirport?.lng)) ? Number(apiAirport.lng) : fallback?.lng ?? null,
  };

  const result = { airport, isDemo: config.demoMode, cached: false };
  setCached(cacheKey, result, AIRPORT_CACHE_TTL_SECONDS);
  return result;
}

/**
 * Enrich departure/arrival coordinates when missing from local fallback table.
 */
async function enrichAirportCoords(flight) {
  const tasks = [];
  if (flight.departure?.iata && (flight.departure.lat === null || flight.departure.lng === null)) {
    tasks.push(
      getAirportDetails(flight.departure.iata)
        .then(({ airport }) => {
          flight.departure.lat = airport.lat;
          flight.departure.lng = airport.lng;
          if (!flight.departure.city && airport.city) flight.departure.city = airport.city;
          if (!flight.departure.country && airport.country) flight.departure.country = airport.country;
        })
        .catch(() => {})
    );
  }
  if (flight.arrival?.iata && (flight.arrival.lat === null || flight.arrival.lng === null)) {
    tasks.push(
      getAirportDetails(flight.arrival.iata)
        .then(({ airport }) => {
          flight.arrival.lat = airport.lat;
          flight.arrival.lng = airport.lng;
          if (!flight.arrival.city && airport.city) flight.arrival.city = airport.city;
          if (!flight.arrival.country && airport.country) flight.arrival.country = airport.country;
        })
        .catch(() => {})
    );
  }
  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
  return flight;
}

/**
 * 1. Search by Flight Number (e.g. "AI840" or "6E 2045") and optional date ("YYYY-MM-DD").
 */
export async function searchByFlightNumber(flightInput, dateInput) {
  const compact = String(flightInput || '').replace(/[\s-]+/g, '').toUpperCase();
  const todayIst = getTodayIst();
  const date = dateInput || todayIst;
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
    // /flight provides richest live telemetry (lat, lng, alt, speed, reg_number, times)
    const liveFlight = await fetchAirLabs('flight', { flight_iata: compact });
    if (liveFlight && !Array.isArray(liveFlight)) {
      rawList = [liveFlight];
    } else if (Array.isArray(liveFlight) && liveFlight.length > 0) {
      rawList = liveFlight;
    } else {
      // Fallback to /schedules if the flight isn't active on /flight yet
      const sched = await fetchAirLabs('schedules', { flight_iata: compact, limit: '20' });
      rawList = Array.isArray(sched) ? sched : [];
    }
  }

  let flights = rawList.map(formatFlight);

  // Filter to the requested IST date when departure date is known
  if (flights.length > 0) {
    flights = flights.filter((f) => {
      const istDate = toIstDate(f.departure.scheduledUtc);
      return !istDate || istDate === date;
    });
  }

  // Enrich airport coords for Leaflet map rendering
  await Promise.all(flights.map(enrichAirportCoords));

  const note =
    !config.demoMode && date !== todayIst && flights.length === 0
      ? 'AirLabs free tier only provides live flight status for today’s active window (up to ~10 hours ahead).'
      : null;

  const result = { flights, date, isDemo: config.demoMode, cached: false, note };
  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}

/**
 * 2. Search by Route (fromIata -> toIata) for a date ("YYYY-MM-DD").
 */
export async function searchByRoute(fromInput, toInput, dateInput) {
  const from = String(fromInput || '').trim().toUpperCase();
  const to = String(toInput || '').trim().toUpperCase();
  const todayIst = getTodayIst();
  const date = dateInput || todayIst;
  const cacheKey = `route:${from}:${to}:${date}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  let rawList = [];

  if (config.demoMode) {
    rawList = getDemoFlightsForRoute(from, to, date);
  } else {
    const sched = await fetchAirLabs('schedules', {
      dep_iata: from,
      arr_iata: to,
      limit: '100',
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

  const note =
    !config.demoMode && date !== todayIst && flights.length === 0
      ? 'AirLabs free tier only shows today’s live schedules (active airport queue window).'
      : null;

  const result = { flights, date, isDemo: config.demoMode, cached: false, note };
  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}

/**
 * 3. Airport Arrivals or Departures Dashboard Board.
 */
export async function getAirportBoard(codeInput, type, hours = 6) {
  const code = String(codeInput || '').trim().toUpperCase();
  const safeHours = [3, 6, 12, 24].includes(Number(hours)) ? Number(hours) : 6;
  const boardCacheKey = `board:${type}:${code}`;

  let baseBoard = getCached(boardCacheKey);
  let fromCache = Boolean(baseBoard);

  if (!baseBoard) {
    let rawList = [];
    if (config.demoMode) {
      rawList = getDemoAirportBoard(code, type);
    } else {
      const paramKey = type === 'arrivals' ? 'arr_iata' : 'dep_iata';
      const sched = await fetchAirLabs('schedules', {
        [paramKey]: code,
        limit: '100',
      });
      rawList = Array.isArray(sched) ? sched : [];
    }

    const seen = new Set();
    const allFlights = [];
    for (const item of rawList) {
      const formatted = formatFlight(item);
      const sideTime =
        type === 'arrivals'
          ? formatted.arrival.scheduledUtc
          : formatted.departure.scheduledUtc;
      const dedupeKey = `${formatted.flightNumberCompact}_${sideTime}`;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        allFlights.push(formatted);
      }
    }

    allFlights.sort((a, b) => {
      const tA =
        Date.parse(
          (type === 'arrivals' ? a.arrival.scheduledUtc : a.departure.scheduledUtc) || ''
        ) || 0;
      const tB =
        Date.parse(
          (type === 'arrivals' ? b.arrival.scheduledUtc : b.departure.scheduledUtc) || ''
        ) || 0;
      return tA - tB;
    });

    baseBoard = {
      rawCount: rawList.length,
      allFlights,
    };
    setCached(boardCacheKey, baseBoard, config.cacheTtlSeconds);
  }

  const nowMs = Date.now();
  const pastGraceMs = Math.min(safeHours * 15, 120) * 60 * 1000;
  const windowStartMs = nowMs - pastGraceMs;
  const windowEndMs = nowMs + safeHours * 60 * 60 * 1000;

  const flights = baseBoard.allFlights.filter((f) => {
    const side = type === 'arrivals' ? f.arrival : f.departure;
    const refIso = side?.actualUtc || side?.estimatedUtc || side?.scheduledUtc;
    if (!refIso) return true;
    const ts = Date.parse(refIso);
    if (Number.isNaN(ts)) return true;
    return ts >= windowStartMs && ts <= windowEndMs;
  });

  const stats = {
    total: flights.length,
    scheduled: 0,
    boarding: 0,
    departed: 0,
    inAir: 0,
    landed: 0,
    delayed: 0,
    cancelled: 0,
  };

  for (const f of flights) {
    if (f.status === 'Scheduled') stats.scheduled += 1;
    else if (f.status === 'Boarding') stats.boarding += 1;
    else if (f.status === 'Departed') stats.departed += 1;
    else if (f.status === 'In Air') stats.inAir += 1;
    else if (f.status === 'Landed') stats.landed += 1;
    else if (f.status === 'Cancelled') stats.cancelled += 1;

    if (f.status === 'Delayed' || (f.delayMinutes >= 5 && f.status !== 'Cancelled')) {
      stats.delayed += 1;
    }
  }

  const firstFlight = baseBoard.allFlights[0];
  const lastFlight = baseBoard.allFlights[baseBoard.allFlights.length - 1];
  const earliestFlightUtc =
    (type === 'arrivals'
      ? firstFlight?.arrival?.scheduledUtc
      : firstFlight?.departure?.scheduledUtc) || null;
  const latestFlightUtc =
    (type === 'arrivals'
      ? lastFlight?.arrival?.scheduledUtc
      : lastFlight?.departure?.scheduledUtc) || null;

  let note = null;
  if (!config.demoMode && baseBoard.rawCount >= 100 && latestFlightUtc) {
    const latestTs = Date.parse(latestFlightUtc);
    if (!Number.isNaN(latestTs) && latestTs < windowEndMs) {
      note = `AirLabs free tier returns up to 100 live flights per request in the active airport queue (currently covering up to ${formatIstClockShort(
        latestFlightUtc
      )}).`;
    }
  }

  return {
    airportCode: code,
    type,
    hours: safeHours,
    timeWindow: {
      startUtc: new Date(windowStartMs).toISOString(),
      endUtc: new Date(windowEndMs).toISOString(),
      dateIst: getTodayIst(),
      earliestFlightUtc,
      latestFlightUtc,
    },
    stats,
    flights,
    rawCount: baseBoard.rawCount,
    isDemo: config.demoMode,
    cached: fromCache,
    note,
  };
}

/**
 * 4. Inbound Aircraft Check using AirLabs /flights?reg_number=...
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
      reason: `Aircraft ${reg} is not currently tracked on an inbound leg to ${airport} (AirLabs tracks active airborne flights, not completed past legs).`,
    };
  }

  setCached(cacheKey, result, config.cacheTtlSeconds);
  return result;
}
