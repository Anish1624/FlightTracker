import { useState, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { AIRPORTS, filterAirports } from '../data/airports.js';

function findExactAirport(text) {
  const q = String(text || '').trim().toLowerCase();
  if (!q) return null;

  const known =
    AIRPORTS.find((a) => a.iata.toLowerCase() === q) ||
    AIRPORTS.find((a) => a.city.toLowerCase() === q) ||
    AIRPORTS.find((a) => `${a.city} (${a.iata})`.toLowerCase() === q) ||
    AIRPORTS.find((a) => a.aliases.split(/\s+/).includes(q)) ||
    null;

  if (known) return known;

  // Allow any valid 3-letter IATA code so global AirLabs airports are searchable
  if (/^[a-z]{3}$/.test(q)) {
    const code = q.toUpperCase();
    return {
      iata: code,
      city: code,
      country: '',
      name: `${code} International / Regional Airport`,
      aliases: '',
    };
  }
  return null;
}

export default function AirportAutocomplete({
  label,
  placeholder,
  value,
  onSelect,
  recentAirports = [],
}) {
  const [query, setQuery] = useState(value ? `${value.city} (${value.iata})` : '');
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    setQuery(value ? (value.city && value.city !== value.iata ? `${value.city} (${value.iata})` : value.iata) : '');
  }, [value]);

  const isSelectedDisplay =
    value &&
    (query === `${value.city} (${value.iata})` || query === value.iata);

  const matches = filterAirports(isSelectedDisplay ? '' : query);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        if (!value && query.trim()) {
          const exact = findExactAirport(query);
          if (exact) {
            onSelect(exact);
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

    const trimmed = next.trim();
    const exactCode = AIRPORTS.find((a) => a.iata.toLowerCase() === trimmed.toLowerCase());
    if (exactCode) {
      onSelect(exactCode);
    } else if (/^[A-Za-z]{3}$/.test(trimmed)) {
      const code = trimmed.toUpperCase();
      onSelect({ iata: code, city: code, country: '', name: `${code} Airport`, aliases: '' });
    } else if (value) {
      onSelect(null);
    }
  }

  function handlePick(airport) {
    onSelect(airport);
    setQuery(airport.city && airport.city !== airport.iata ? `${airport.city} (${airport.iata})` : airport.iata);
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
    setOpen(false);
    if (!value && query.trim()) {
      const exact = findExactAirport(query);
      if (exact) {
        onSelect(exact);
      }
    }
  }

  const showRecent = open && !query.trim() && recentAirports.length > 0;

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
        {label}
      </label>

      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#38BDF8]/80" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-slate-700/70 bg-[#080D1A]/90 py-2.5 pl-10 pr-9 text-sm font-medium text-[#F5F7FF] placeholder:text-slate-500 transition focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
            className="absolute right-2.5 rounded-lg p-1 text-[#A7B3C8] transition hover:bg-slate-800 hover:text-[#F5F7FF]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-30 mt-1.5 max-h-68 w-full overflow-auto rounded-xl border border-slate-700/80 bg-[#0D1628] py-1.5 shadow-2xl">
          {showRecent && (
            <div className="border-b border-slate-800/80 px-3 pb-2 pt-1">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                Recently Searched
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentAirports.map((code) => {
                  const found = AIRPORTS.find((a) => a.iata === code) || {
                    iata: code,
                    city: code,
                    name: `${code} Airport`,
                  };
                  return (
                    <button
                      key={code}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handlePick(found);
                      }}
                      className="rounded-lg border border-slate-700/80 bg-[#111D32] px-2 py-1 font-mono-code text-xs font-semibold text-[#38BDF8] transition hover:border-[#38BDF8]/60"
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matches.length === 0 ? (
            <div className="px-3.5 py-2.5 text-xs text-[#A7B3C8]">
              {/^[A-Za-z]{3}$/.test(query.trim()) ? (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const code = query.trim().toUpperCase();
                    handlePick({ iata: code, city: code, name: `${code} Airport` });
                  }}
                  className="flex w-full items-center justify-between text-left text-[#F5F7FF]"
                >
                  <span>Use airport code <strong className="text-[#38BDF8]">{query.trim().toUpperCase()}</strong></span>
                  <span className="rounded bg-[#38BDF8]/15 px-2 py-0.5 font-mono-code text-xs font-bold text-[#38BDF8]">
                    {query.trim().toUpperCase()}
                  </span>
                </button>
              ) : (
                'No matching airport in local list. Type a 3-letter IATA code (e.g. HYD, DEL, DXB).'
              )}
            </div>
          ) : (
            <ul>
              {matches.map((airport, idx) => (
                <li key={airport.iata}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePick(airport);
                    }}
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left transition ${
                      idx === highlightIndex
                        ? 'bg-[#38BDF8]/15 text-[#F5F7FF]'
                        : 'hover:bg-[#111D32]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-sm font-semibold text-[#F5F7FF]">
                        {airport.city}
                        {airport.country ? (
                          <span className="ml-1.5 text-xs font-normal text-[#A7B3C8]">
                            {airport.country}
                          </span>
                        ) : null}
                      </div>
                      <div className="truncate text-xs text-[#A7B3C8]">
                        {airport.name}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2 py-0.5 font-mono-code text-xs font-bold text-[#38BDF8]">
                      {airport.iata}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
