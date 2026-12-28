import { useState, useEffect, useCallback, useRef } from 'react';
import FlightDetail from '../components/FlightDetail.jsx';
import { fetchByFlightNumber, fetchInboundAircraft } from '../services/api.js';
import { getTodayIstDate } from '../utils/formatTime.js';

const AUTO_REFRESH_MS = 2 * 60 * 1000;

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

  const lastInboundKeyRef = useRef('');

  const loadInbound = useCallback(async (targetFlight, force = false) => {
    if (!targetFlight) return;
    const reg = targetFlight.aircraft?.registration;
    const depAirport = targetFlight.departure?.iata;
    const date = (targetFlight.departure?.scheduledUtc || '').slice(0, 10) || getTodayIstDate();

    if (!reg) {
      setInbound({
        available: false,
        reason: 'Airline has not published the aircraft tail number (reg_number) for this flight yet.',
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

  useEffect(() => {
    const timer = setInterval(() => {
      refreshStatus();
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [refreshStatus]);

  return (
    <div className="space-y-3">
      {refreshError && (
        <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs text-[#FDE68A]">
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
