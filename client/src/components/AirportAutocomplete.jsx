import { useState, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { AIRPORTS, filterAirports } from '../data/airports.js';

/**
 * Find an exact airport if the user typed an IATA code ("DEL") or city name ("Delhi")
 * without clicking the dropdown.
 */
function findExactAirport(text) {
  const q = String(text || '').trim().toLowerCase();
  if (!q) return null;

  return (
    AIRPORTS.find((a) => a.iata.toLowerCase() === q) ||
    AIRPORTS.find((a) => a.city.toLowerCase() === q) ||
    AIRPORTS.find((a) => `${a.city} (${a.iata})`.toLowerCase() === q) ||
    AIRPORTS.find((a) => a.aliases.split(/\s+/).includes(q)) ||
    null
  );
}

export default function AirportAutocomplete({
  label,
  placeholder,
  value,
  onSelect,
}) {
  const [query, setQuery] = useState(value ? `${value.city} (${value.iata})` : '');
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    setQuery(value ? `${value.city} (${value.iata})` : '');
  }, [value]);

  const matches = filterAirports(
    value && query === `${value.city} (${value.iata})` ? '' : query
  );

  // Close dropdown and auto-resolve exact matches when clicking outside
  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        if (!value && query.trim()) {
          const exact = findExactAirport(query);
          if (exact) {
            onSelect(exact);
            setQuery(`${exact.city} (${exact.iata})`);
          }
        }
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [value, query, onSelect]);

  function handleInputChange(e) {
    const next = e.target.value;
    setQuery(next);
    setOpen(true);
    setHighlightIndex(0);

    // If user typed an exact 3-letter IATA code (like DEL), auto-select immediately
    const exactCode = AIRPORTS.find((a) => a.iata.toLowerCase() === next.trim().toLowerCase());
    if (exactCode) {
      onSelect(exactCode);
    } else if (value) {
      onSelect(null);
    }
  }

  function handlePick(airport) {
    onSelect(airport);
    setQuery(`${airport.city} (${airport.iata})`);
    setOpen(false);
  }

  function handleClear() {
    setQuery('');
    onSelect(null);
    setHighlightIndex(0);
    setOpen(true);
  }

  function handleKeyDown(e) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (e.key === 'ArrowDown' && matches.length > 0) {
      e.preventDefault();
      setHighlightIndex((i) => (i + 1) % matches.length);
    } else if (e.key === 'ArrowUp' && matches.length > 0) {
      e.preventDefault();
      setHighlightIndex((i) => (i - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter' && open && matches.length > 0) {
      e.preventDefault();
      const picked = matches[highlightIndex] || matches[0];
      if (picked) handlePick(picked);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function handleBlur() {
    if (!value && query.trim()) {
      const exact = findExactAirport(query);
      if (exact) {
        onSelect(exact);
        setQuery(`${exact.city} (${exact.iata})`);
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </label>

      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
            className="absolute right-2.5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (
        <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {matches.length === 0 ? (
            <li className="px-3 py-2.5 text-xs text-slate-500">
              No matching airport found. Try a city name or 3-letter IATA code (e.g. DEL, BOM).
            </li>
          ) : (
            matches.map((airport, idx) => (
              <li key={airport.iata}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    // Use onMouseDown so picking runs before input onBlur
                    e.preventDefault();
                    handlePick(airport);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left transition ${
                    idx === highlightIndex ? 'bg-indigo-50' : 'hover:bg-indigo-50'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {airport.city}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {airport.name}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    {airport.iata}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
