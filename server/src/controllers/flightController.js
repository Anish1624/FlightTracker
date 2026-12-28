import { config } from '../config/config.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getTodayIst,
  searchByFlightNumber,
  searchByRoute,
  checkInboundAircraft,
  getAirportDetails,
  getAirportBoard,
} from '../services/flightService.js';

function isValidDate(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''));
}

function isValidIata(code) {
  return /^[A-Za-z]{3}$/.test(String(code || '').trim());
}

function parseHoursParam(rawHours) {
  if (rawHours === undefined || rawHours === '') return 6;
  const parsed = Number(rawHours);
  if (![3, 6, 12, 24].includes(parsed)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Time range must be 3, 6, 12, or 24 hours.');
  }
  return parsed;
}

export function getHealth(req, res) {
  res.json({
    ok: true,
    provider: 'airlabs',
    mode: config.demoMode ? 'demo' : 'live',
    cacheTtlSeconds: config.cacheTtlSeconds,
  });
}

export async function getFlightByNumber(req, res, next) {
  try {
    const flight = String(req.query.flight || '').trim();
    const rawDate = String(req.query.date || '').trim();
    const date = rawDate || getTodayIst();

    if (!flight) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please enter a flight number (for example: AI840 or 6E 2045).');
    }
    if (!/^[A-Za-z0-9\s-]{2,10}$/.test(flight)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid flight number format. Use airline code + number (e.g. AI840).');
    }
    if (!isValidDate(date)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid date (YYYY-MM-DD).');
    }

    const data = await searchByFlightNumber(flight, date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getFlightsByRoute(req, res, next) {
  try {
    const from = String(req.query.from || '').trim().toUpperCase();
    const to = String(req.query.to || '').trim().toUpperCase();
    const rawDate = String(req.query.date || '').trim();
    const date = rawDate || getTodayIst();

    if (!isValidIata(from) || !isValidIata(to)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please choose valid 3-letter source and destination airport codes.');
    }
    if (from === to) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Departure and arrival airports must be different.');
    }
    if (!isValidDate(date)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid date (YYYY-MM-DD).');
    }

    const data = await searchByRoute(from, to, date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAirportByCode(req, res, next) {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!isValidIata(code)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid 3-letter airport IATA code (e.g. HYD).');
    }

    const data = await getAirportDetails(code);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAirportArrivals(req, res, next) {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!isValidIata(code)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid 3-letter airport IATA code (e.g. HYD).');
    }
    const hours = parseHoursParam(req.query.hours);

    const data = await getAirportBoard(code, 'arrivals', hours);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAirportDepartures(req, res, next) {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!isValidIata(code)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please provide a valid 3-letter airport IATA code (e.g. HYD).');
    }
    const hours = parseHoursParam(req.query.hours);

    const data = await getAirportBoard(code, 'departures', hours);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getInboundAircraft(req, res, next) {
  try {
    const reg = String(req.query.reg || '').trim();
    const airport = String(req.query.airport || '').trim().toUpperCase();
    const date = String(req.query.date || '').trim();

    if (!isValidIata(airport)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'A valid 3-letter departure airport code is required.');
    }

    const data = await checkInboundAircraft(reg, airport, date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
