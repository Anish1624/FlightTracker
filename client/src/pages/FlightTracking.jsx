import { useState, useEffect, useCallback, useRef } from 'react';
import FlightDetail from '../components/FlightDetail.jsx';
import { fetchByFlightNumber, fetchInboundAircraft } from '../services/api.js';
import { getTodayIstDate } from '../utils/formatTime.js';

const AUTO_REFRESH_MS = 2 * 60 * 1000; // 2 minutes

export default function FlightTracking({
  initialFlight,
  isSaved,
  onToggleSave,
  onBack,
}) {
  const [flight, setFlight] = useState(initialFlight);
  const [inbound, setInbound] = useState(null);
  const [inboundLoading, setInboundLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  // Prevent duplicate inbound API calls (e.g. React StrictMode double-mount)
  const lastInboundKeyRef = useRef('');

  const loadInbound = useCallback(async (targetFlight, force = false) => {
    if (!targetFlight) return;
    const reg = targetFlight.aircraft?.registration;
    const depAirport = targetFlight.departure?.iata;
    const date = (targetFlight.departure?.scheduledUtc || '').slice(0, 10) || getTodayIstDate();

    if (!reg) {
      setInbound({
        available: false,
        reason: 'Airline has not published the aircraft tail number for this flight yet.',
      });
      return;
    }

    const requestKey = `${reg}:${depAirport}:${date}`;
    if (!force && lastInboundKeyRef.current === requestKey) {
      return;
    }
    lastInboundKeyRef.current = requestKey;

    setInboundLoading(true);
    try {
      const data = await fetchInboundAircraft(reg, depAirport, date);
      setInbound(data);
    } catch {
      setInbound({
        available: false,
        reason: 'Could not check inbound aircraft status right now.',
      });
    } finally {
      setInboundLoading(false);
    }
  }, []);

  // Sync and load inbound leg once when opening a flight
  useEffect(() => {
    setFlight(initialFlight);
    setLastUpdated(new Date());
    setRefreshError('');
    lastInboundKeyRef.current = '';
    loadInbound(initialFlight);
  }, [initialFlight, loadInbound]);

  const refreshStatus = useCallback(async () => {
    if (!flight?.flightNumberCompact) return;
    const date =
      (flight.departure?.scheduledUtc || '').slice(0, 10) || getTodayIstDate();

    setRefreshing(true);
    setRefreshError('');
    try {
      const data = await fetchByFlightNumber(flight.flightNumberCompact, date);
      const updated = (data.flights || []).find((f) => f.id === flight.id) || data.flights?.[0];
      if (updated) {
        setFlight(updated);
        loadInbound(updated, true);
      }
      setLastUpdated(new Date());
    } catch (err) {
      setRefreshError(err.message || 'Auto-refresh failed. Showing last known status.');
    } finally {
      setRefreshing(false);
    }
  }, [flight, loadInbound]);

  // Auto-refresh every 2 minutes while this page stays open
  useEffect(() => {
    const timer = setInterval(() => {
      refreshStatus();
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [refreshStatus]);

  return (
    <div className="space-y-3">
      {refreshError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {refreshError}
        </div>
      )}

      <FlightDetail
        flight={flight}
        inbound={inbound}
        inboundLoading={inboundLoading}
        refreshing={refreshing}
        lastUpdated={lastUpdated}
        isSaved={isSaved}
        onToggleSave={onToggleSave}
        onRefresh={refreshStatus}
        onBack={onBack}
      />
    </div>
  );
}
