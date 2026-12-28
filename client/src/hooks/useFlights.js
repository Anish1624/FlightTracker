import { useState, useEffect, useCallback } from 'react';
import { fetchHealth, fetchByFlightNumber, fetchByRoute } from '../services/api.js';
import { getTodayIstDate } from '../utils/formatTime.js';

const STORAGE_KEY = 'flight_track_india_saved_flights_v1';

function readSavedFlights() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Custom React hook that manages flight search results, friendly errors,
 * backend status, and the user's "My Flights" list stored in localStorage.
 */
export function useFlights() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emptyMessage, setEmptyMessage] = useState('');
  const [infoNote, setInfoNote] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [savedFlights, setSavedFlights] = useState(readSavedFlights);

  // Check backend mode (Demo vs Live) once on startup so the banner doesn't jump later
  useEffect(() => {
    let cancelled = false;
    fetchHealth()
      .then((health) => {
        if (!cancelled) {
          setIsDemo(health?.mode === 'demo');
        }
      })
      .catch(() => {
        // Ignore startup check failure; search will show a clear connection error if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedFlights));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [savedFlights]);

  const clearResults = useCallback(() => {
    setResults([]);
    setError('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(false);
  }, []);

  const searchFlightNumber = useCallback(async (flightNumber, date) => {
    setLoading(true);
    setError('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(true);

    try {
      const data = await fetchByFlightNumber(flightNumber, date);
      const list = Array.isArray(data.flights) ? data.flights : [];
      setResults(list);
      setIsDemo(Boolean(data.isDemo));
      setInfoNote(data.note || '');
      if (list.length === 0 && !data.note) {
        setEmptyMessage(
          `No flight found for "${flightNumber.toUpperCase()}" on ${date}. Check the flight code (e.g. 6E 2045) or date.`
        );
      }
    } catch (err) {
      setResults([]);
      setError(err.message || 'Could not fetch flight status.');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchRoute = useCallback(async (from, to, date) => {
    setLoading(true);
    setError('');
    setEmptyMessage('');
    setInfoNote('');
    setHasSearched(true);

    try {
      const data = await fetchByRoute(from, to, date);
      const list = Array.isArray(data.flights) ? data.flights : [];
      setResults(list);
      setIsDemo(Boolean(data.isDemo));
      setInfoNote(data.note || '');
      if (list.length === 0 && !data.note) {
        setEmptyMessage(`No scheduled flights found from ${from} to ${to} on ${date}.`);
      }
    } catch (err) {
      setResults([]);
      setError(err.message || 'Could not fetch flights for this route.');
    } finally {
      setLoading(false);
    }
  }, []);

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
    results,
    loading,
    error,
    emptyMessage,
    infoNote,
    isDemo,
    hasSearched,
    savedFlights,
    clearResults,
    searchFlightNumber,
    searchRoute,
    isFlightSaved,
    toggleSaveFlight,
    removeSavedFlight,
  };
}
