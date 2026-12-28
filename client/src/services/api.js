// Talks to our Express backend (/api/*) so API keys stay strictly on the server.

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const inFlightRequests = new Map();

async function requestJson(path) {
  if (inFlightRequests.has(path)) {
    return inFlightRequests.get(path);
  }

  const promise = (async () => {
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`);
    } catch {
      const err = new Error(
        'Unable to connect to the server. Please check your internet connection and verify the backend is running.'
      );
      err.code = 'NETWORK_ERROR';
      throw err;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      const err = new Error('Received an unexpected response from the server.');
      err.code = 'UPSTREAM_ERROR';
      throw err;
    }

    if (!response.ok) {
      const err = new Error(payload?.message || `Request failed (status ${response.status}).`);
      err.code = payload?.error || 'API_ERROR';
      err.status = response.status;
      throw err;
    }

    return payload;
  })();

  inFlightRequests.set(path, promise);
  try {
    return await promise;
  } finally {
    inFlightRequests.delete(path);
  }
}

export function fetchHealth() {
  return requestJson('/api/health');
}

export function fetchByFlightNumber(flight, date) {
  const params = new URLSearchParams({ flight: flight.trim() });
  if (date) params.set('date', date);
  return requestJson(`/api/flights/number?${params.toString()}`);
}

export function fetchByRoute(from, to, date) {
  const params = new URLSearchParams({ from, to });
  if (date) params.set('date', date);
  return requestJson(`/api/flights/route?${params.toString()}`);
}

export function fetchAirportInfo(code) {
  return requestJson(`/api/airports/${encodeURIComponent(code.trim().toUpperCase())}`);
}

export function fetchAirportArrivals(code, hours = 6) {
  const params = new URLSearchParams({ hours: String(hours) });
  return requestJson(
    `/api/airports/${encodeURIComponent(code.trim().toUpperCase())}/arrivals?${params.toString()}`
  );
}

export function fetchAirportDepartures(code, hours = 6) {
  const params = new URLSearchParams({ hours: String(hours) });
  return requestJson(
    `/api/airports/${encodeURIComponent(code.trim().toUpperCase())}/departures?${params.toString()}`
  );
}

export function fetchInboundAircraft(reg, airport, date) {
  const params = new URLSearchParams({
    reg: reg || '',
    airport: airport || '',
    date: date || '',
  });
  return requestJson(`/api/flights/inbound?${params.toString()}`);
}
