// Talks to our Express backend (/api/*) so the secret API key stays off the browser.
// In local development, Vite proxies /api to http://127.0.0.1:5000.
// In production (Vercel), set VITE_API_BASE_URL to your Render backend URL.

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

// Share identical in-flight GET requests so React StrictMode dev mounts
// or rapid double-clicks don't send duplicate requests to the server.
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
      throw new Error(
        'Unable to reach the server. Please check your internet connection and make sure the backend is running.'
      );
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      throw new Error('Received an unexpected response from the server.');
    }

    if (!response.ok) {
      throw new Error(payload?.message || `Request failed (status ${response.status}).`);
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
  const params = new URLSearchParams({ flight: flight.trim(), date });
  return requestJson(`/api/flights/number?${params.toString()}`);
}

export function fetchByRoute(from, to, date) {
  const params = new URLSearchParams({ from, to, date });
  return requestJson(`/api/flights/route?${params.toString()}`);
}

export function fetchInboundAircraft(reg, airport, date) {
  const params = new URLSearchParams({
    reg: reg || '',
    airport: airport || '',
    date: date || '',
  });
  return requestJson(`/api/flights/inbound?${params.toString()}`);
}
