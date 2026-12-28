import { config } from '../config/config.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  searchByFlightNumber,
  searchByRoute,
  checkInboundAircraft,
} from '../services/flightService.js';

function isValidDate(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''));
}

function isValidIata(code) {
  return /^[A-Za-z]{3}$/.test(String(code || '').trim());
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
    const date = String(req.query.date || '').trim();

    if (!flight) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please enter a flight number (for example: 6E 2045).');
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
    const date = String(req.query.date || '').trim();

    if (!isValidIata(from) || !isValidIata(to)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Please choose valid 3-letter source and destination airports.');
    }
    if (from === to) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Source and destination airports must be different.');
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
