import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchHealth,
  fetchByFlightNumber,
  fetchByRoute,
  fetchAirportInfo,
  fetchAirportArrivals,
  fetchAirportDepartures,
} from '../services/api.js';
import { getTodayIstDate } from '../utils/formatTime.js';

const SAVED_STORAGE_KEY = 'flight_tracker_saved_flights_v1';
const HISTORY_STORAGE_KEY = 'flight_tracker_recent_searches_v1';

function readSavedFlights() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      airports: Array.isArray(parsed.airports) ? parsed.airports : [],
      flights: Array.isArray(parsed.flights) ? parsed.flights : [],
      routes: Array.isArray(parsed.routes) ? parsed.routes : [],
    };
  } catch {
    return { airports: [], flights: [], routes: [] };
  }
}

function pushUnique(list, item, max = 6) {
  if (!item) return list;
  const clean = String(item).trim().toUpperCase();
  return [clean, ...list.filter((x) => x !== clean)].slice(0, max);
}

export function useFlights() {
  const [searchMode, setSearchMode] = useState('route'); // 'route' | 'number' | 'airport'
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [emptyMessage, setEmptyMessage] = useState('');
  const [infoNote, setInfoNote] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Airport Dashboard state
  const [airportInfo, setAirportInfo] = useState(null);
  const [arrivalsData, setArrivalsData] = useState(null);
  const [departuresData, setDeparturesData] = useState(null);
  const [airportHours, setAirportHours] = useState(6);
  const [airportRefreshing, setAirportRefreshing] = useState(false);

  const [savedFlights, setSavedFlights] = useState(readSavedFlights);
  const [history, setHistory] = useState(readHistory);

  const lastQueryRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetchHealth()
      .then((health) => {
        if (!cancelled) {
          setIsDemo(health?.mode === 'demo');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedFlights));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedFlights]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const clearResults = useCallback(() => {
    setResults([]);
    setAirportInfo(null);
    setArrivalsData(null);
    setDeparturesData(null);
    setError('');
    setErrorCode('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(false);
  }, []);

  const handleModeChange = useCallback(
    (nextMode) => {
      setSearchMode(nextMode);
      clearResults();
    },
    [clearResults]
  );

  const clearHistory = useCallback(() => {
    setHistory({ airports: [], flights: [], routes: [] });
  }, []);

  const searchFlightNumber = useCallback(async (flightNumber, date) => {
    const cleanNum = flightNumber.replace(/[\s-]+/g, '').toUpperCase();
    lastQueryRef.current = { type: 'number', flightNumber, date };

    setLoading(true);
    setError('');
    setErrorCode('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(true);

    try {
      const data = await fetchByFlightNumber(flightNumber, date);
      const list = Array.isArray(data.flights) ? data.flights : [];
      setResults(list);
      setIsDemo(Boolean(data.isDemo));
      setInfoNote(data.note || '');
      if (list.length > 0) {
        setHistory((prev) => ({
          ...prev,
          flights: pushUnique(prev.flights, cleanNum),
        }));
      }

      if (list.length === 0 && !data.note) {
        setEmptyMessage(
          `No flight found for "${cleanNum}" on ${date || getTodayIstDate()}. Check the airline code and flight digits, or try another date.`
        );
      }
    } catch (err) {
      setResults([]);
      setError(err.message || 'Could not fetch flight status.');
      setErrorCode(err.code || 'API_ERROR');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchRoute = useCallback(async (from, to, date) => {
    lastQueryRef.current = { type: 'route', from, to, date };

    setLoading(true);
    setError('');
    setErrorCode('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(true);

    try {
      const data = await fetchByRoute(from, to, date);
      const list = Array.isArray(data.flights) ? data.flights : [];
      setResults(list);
      setIsDemo(Boolean(data.isDemo));
      setInfoNote(data.note || '');
      if (list.length > 0) {
        setHistory((prev) => ({
          ...prev,
          airports: pushUnique(pushUnique(prev.airports, from), to),
          routes: pushUnique(prev.routes, `${from}-${to}`),
        }));
      }

      if (list.length === 0 && !data.note) {
        setEmptyMessage(
          `No flights found from ${from} to ${to} on ${date || getTodayIstDate()}.`
        );
      }
    } catch (err) {
      setResults([]);
      setError(err.message || 'Could not fetch flights for this route.');
      setErrorCode(err.code || 'API_ERROR');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchAirport = useCallback(
    async (codeInput, customHours) => {
      const code = String(codeInput || '').trim().toUpperCase();
      const targetHours = customHours || airportHours;
      lastQueryRef.current = { type: 'airport', code, hours: targetHours };

      setLoading(true);
      setError('');
      setErrorCode('');
      setEmptyMessage('');
      setInfoNote('');
      setHasSearched(true);

      try {
        const [infoRes, arrRes, depRes] = await Promise.all([
          fetchAirportInfo(code),
          fetchAirportArrivals(code, targetHours),
          fetchAirportDepartures(code, targetHours),
        ]);

        setAirportInfo(infoRes.airport);
        setArrivalsData(arrRes);
        setDeparturesData(depRes);
        setAirportHours(targetHours);
        setIsDemo(Boolean(arrRes.isDemo || depRes.isDemo));

        setHistory((prev) => ({
          ...prev,
          airports: pushUnique(prev.airports, code),
        }));
      } catch (err) {
        setAirportInfo(null);
        setArrivalsData(null);
        setDeparturesData(null);
        setError(err.message || `Could not load airport dashboard for ${code}.`);
        setErrorCode(err.code || 'API_ERROR');
      } finally {
        setLoading(false);
      }
    },
    [airportHours]
  );

  const changeAirportHours = useCallback(
    async (nextHours) => {
      if (!airportInfo?.iata) return;
      setAirportHours(nextHours);
      setAirportRefreshing(true);
      setError('');
      setErrorCode('');
      try {
        const [arrRes, depRes] = await Promise.all([
          fetchAirportArrivals(airportInfo.iata, nextHours),
          fetchAirportDepartures(airportInfo.iata, nextHours),
        ]);
        setArrivalsData(arrRes);
        setDeparturesData(depRes);
      } catch (err) {
        setError(err.message || 'Could not update schedule time range.');
        setErrorCode(err.code || 'API_ERROR');
      } finally {
        setAirportRefreshing(false);
      }
    },
    [airportInfo]
  );

  const refreshAirportBoard = useCallback(async () => {
    if (!airportInfo?.iata) return;
    setAirportRefreshing(true);
    setError('');
    setErrorCode('');
    try {
      const [arrRes, depRes] = await Promise.all([
        fetchAirportArrivals(airportInfo.iata, airportHours),
        fetchAirportDepartures(airportInfo.iata, airportHours),
      ]);
      setArrivalsData(arrRes);
      setDeparturesData(depRes);
    } catch (err) {
      setError(err.message || 'Could not refresh airport board.');
      setErrorCode(err.code || 'API_ERROR');
    } finally {
      setAirportRefreshing(false);
    }
  }, [airportInfo, airportHours]);

  const retryLastSearch = useCallback(() => {
    const q = lastQueryRef.current;
    if (!q) return;
    if (q.type === 'route') searchRoute(q.from, q.to, q.date);
    else if (q.type === 'number') searchFlightNumber(q.flightNumber, q.date);
    else if (q.type === 'airport') searchAirport(q.code, q.hours);
  }, [searchRoute, searchFlightNumber, searchAirport]);

  const isFlightSaved = useCallback(
    (flightId) => savedFlights.some((f) => f.id === flightId),
    [savedFlights]
  );

  const toggleSaveFlight = useCallback((flight) => {
    setSavedFlights((prev) => {
      const exists = prev.some((f) => f.id === flight.id);
      if (exists) {
        return prev.filter((f) => f.id !== flight.id);
      }
      return [
        {
          ...flight,
          savedDate: (flight.departure?.scheduledUtc || '').slice(0, 10) || getTodayIstDate(),
        },
        ...prev,
      ];
    });
  }, []);

  const removeSavedFlight = useCallback((flightId) => {
    setSavedFlights((prev) => prev.filter((f) => f.id !== flightId));
  }, []);

  return {
    searchMode,
    results,
    loading,
    error,
    errorCode,
    emptyMessage,
    infoNote,
    isDemo,
    hasSearched,
    airportInfo,
    arrivalsData,
    departuresData,
    airportHours,
    airportRefreshing,
    savedFlights,
    recentAirports: history.airports,
    recentFlights: history.flights,
    recentRoutes: history.routes,
    clearHistory,
    handleModeChange,
    searchFlightNumber,
    searchRoute,
    searchAirport,
    changeAirportHours,
    refreshAirportBoard,
    retryLastSearch,
    isFlightSaved,
    toggleSaveFlight,
    removeSavedFlight,
  };
}
