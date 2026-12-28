import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ArrowLeftRight,
  Calendar,
  Hash,
  Route,
  Building2,
  X,
  Loader2,
  Clock,
} from 'lucide-react';
import AirportAutocomplete from './AirportAutocomplete.jsx';
import { AIRPORTS, AIRLINE_PREFIXES } from '../data/airports.js';
import { getTodayIstDate } from '../utils/formatTime.js';

const SEARCH_MODES = [
  { id: 'route', label: 'Search by Route', shortLabel: 'By Route', icon: Route },
  { id: 'number', label: 'Search by Flight Number', shortLabel: 'Flight No.', icon: Hash },
  { id: 'airport', label: 'Search by Airport Code', shortLabel: 'Airport', icon: Building2 },
];

export default function SearchTabs({
  activeMode,
  onModeChange,
  onSearchRoute,
  onSearchNumber,
  onSearchAirport,
  loading,
  recentAirports = [],
  recentFlights = [],
  recentRoutes = [],
  onClearHistory,
}) {
  const [fromAirport, setFromAirport] = useState(null);
  const [toAirport, setToAirport] = useState(null);
  const [routeDate, setRouteDate] = useState(getTodayIstDate);

  const [flightNumber, setFlightNumber] = useState('');
  const [flightDate, setFlightDate] = useState(getTodayIstDate);
  const [showAirlineHints, setShowAirlineHints] = useState(false);

  const [hubAirport, setHubAirport] = useState(null);
  const [validationError, setValidationError] = useState('');

  function handleSwitchMode(modeId) {
    if (modeId === activeMode) return;
    setValidationError('');
    onModeChange(modeId);
  }

  function handleSwapAirports() {
    setFromAirport(toAirport);
    setToAirport(fromAirport);
    setValidationError('');
  }

  function handleClearCurrent() {
    setValidationError('');
    if (activeMode === 'route') {
      setFromAirport(null);
      setToAirport(null);
      setRouteDate(getTodayIstDate());
    } else if (activeMode === 'number') {
      setFlightNumber('');
      setFlightDate(getTodayIstDate());
    } else {
      setHubAirport(null);
    }
  }

  function handleSubmitRoute(e) {
    e.preventDefault();
    if (!fromAirport) {
      setValidationError('Please select a departure airport (e.g. HYD or Hyderabad).');
      return;
    }
    if (!toAirport) {
      setValidationError('Please select an arrival airport (e.g. DEL or New Delhi).');
      return;
    }
    if (fromAirport.iata === toAirport.iata) {
      setValidationError('Departure and arrival airports must be different.');
      return;
    }
    setValidationError('');
    onSearchRoute(fromAirport.iata, toAirport.iata, routeDate || getTodayIstDate());
  }

  function handleSubmitNumber(e) {
    e.preventDefault();
    const trimmed = flightNumber.trim().toUpperCase();
    if (!trimmed) {
      setValidationError('Please enter a flight number (for example: AI840 or 6E 409).');
      return;
    }
    if (!/^[A-Z0-9\s-]{2,10}$/.test(trimmed)) {
      setValidationError('Please enter a valid airline prefix + flight number (e.g. AI840).');
      return;
    }
    setValidationError('');
    setShowAirlineHints(false);
    onSearchNumber(trimmed, flightDate || getTodayIstDate());
  }

  function handleSubmitAirport(e) {
    e.preventDefault();
    if (!hubAirport?.iata) {
      setValidationError('Please enter or select a 3-letter airport IATA code (e.g. HYD).');
      return;
    }
    setValidationError('');
    onSearchAirport(hubAirport.iata);
  }

  function quickRoute(fromCode, toCode) {
    const f = AIRPORTS.find((a) => a.iata === fromCode) || { iata: fromCode, city: fromCode, name: `${fromCode} Airport` };
    const t = AIRPORTS.find((a) => a.iata === toCode) || { iata: toCode, city: toCode, name: `${toCode} Airport` };
    setFromAirport(f);
    setToAirport(t);
    setValidationError('');
    onSearchRoute(f.iata, t.iata, routeDate || getTodayIstDate());
  }

  function quickFlight(code) {
    setFlightNumber(code);
    setValidationError('');
    setShowAirlineHints(false);
    onSearchNumber(code, flightDate || getTodayIstDate());
  }

  function quickAirport(code) {
    const a = AIRPORTS.find((x) => x.iata === code) || { iata: code, city: code, name: `${code} Airport` };
    setHubAirport(a);
    setValidationError('');
    onSearchAirport(a.iata);
  }

  const matchingPrefixes = AIRLINE_PREFIXES.filter((p) => {
    const q = flightNumber.trim().toUpperCase();
    if (!q) return true;
    return p.code.startsWith(q.slice(0, 2)) || p.name.toUpperCase().includes(q);
  }).slice(0, 6);

  const shouldShowAirlineHints =
    showAirlineHints &&
    !/\d/.test(flightNumber) &&
    matchingPrefixes.length > 0;

  return (
    <section className="glass-panel relative z-20 rounded-2xl p-4 sm:p-6">
      {/* 3-Mode Segmented Selector */}
      <div
        role="tablist"
        aria-label="Search Mode"
        className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800/90 bg-[#080D1A]/90 p-1.5"
      >
        {SEARCH_MODES.map((mode) => {
          const Icon = mode.icon;
          const active = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSwitchMode(mode.id)}
              className={`relative flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                active ? 'text-[#080D1A]' : 'text-[#A7B3C8] hover:text-[#F5F7FF]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="search-mode-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] shadow-[0_0_20px_rgba(56,189,248,0.28)]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 hidden md:inline">{mode.label}</span>
              <span className="relative z-10 md:hidden">{mode.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Form Area */}
      <AnimatePresence mode="wait">
        {activeMode === 'route' && (
          <motion.form
            key="form-route"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onSubmit={handleSubmitRoute}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_180px] md:items-end">
              <AirportAutocomplete
                label="Departure Airport"
                placeholder="City or IATA (e.g. HYD)"
                value={fromAirport}
                recentAirports={recentAirports}
                onSelect={(airport) => {
                  setFromAirport(airport);
                  if (validationError) setValidationError('');
                }}
              />

              <div className="flex justify-center md:pb-1">
                <button
                  type="button"
                  onClick={handleSwapAirports}
                  title="Swap airports"
                  aria-label="Swap departure and arrival airports"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0D1628] text-[#38BDF8] transition hover:border-[#38BDF8]/60 hover:bg-[#111D32]"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              <AirportAutocomplete
                label="Arrival Airport"
                placeholder="City or IATA (e.g. DEL)"
                value={toAirport}
                recentAirports={recentAirports}
                onSelect={(airport) => {
                  setToAirport(airport);
                  if (validationError) setValidationError('');
                }}
              />

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                  Travel Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#38BDF8]/80" />
                  <input
                    type="date"
                    value={routeDate}
                    onChange={(e) => setRouteDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/70 bg-[#080D1A]/90 py-2.5 pl-9 pr-3 text-sm font-medium text-[#F5F7FF] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
                  />
                </div>
              </div>
            </div>

            {validationError && (
              <p className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#FCA5A5]">
                {validationError}
              </p>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#0284C7] px-5 py-3 text-sm font-bold text-[#080D1A] shadow-[0_10px_25px_-10px_rgba(56,189,248,0.6)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>{loading ? 'Searching Route Flights...' : 'Search Route Flights'}</span>
              </button>

              {(fromAirport || toAirport) && (
                <button
                  type="button"
                  onClick={handleClearCurrent}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0D1628] px-4 py-3 text-xs font-semibold text-[#A7B3C8] transition hover:border-slate-600 hover:text-[#F5F7FF]"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#A7B3C8]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Popular:</span>
                {[
                  ['HYD', 'DEL'],
                  ['DEL', 'BOM'],
                  ['BLR', 'BOM'],
                  ['MAA', 'HYD'],
                ].map(([f, t]) => (
                  <button
                    key={`${f}-${t}`}
                    type="button"
                    onClick={() => quickRoute(f, t)}
                    className="rounded-lg border border-slate-700/70 bg-[#0D1628] px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
                  >
                    {f} → {t}
                  </button>
                ))}
                {recentRoutes.slice(0, 3).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      const [f, t] = r.split('-');
                      if (f && t) quickRoute(f, t);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
                  >
                    <Clock className="h-3 w-3" />
                    {r.replace('-', ' → ')}
                  </button>
                ))}
              </div>
              {recentRoutes.length > 0 && onClearHistory && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[11px] text-slate-500 hover:text-[#A7B3C8]"
                >
                  Clear history
                </button>
              )}
            </div>
          </motion.form>
        )}

        {activeMode === 'number' && (
          <motion.form
            key="form-number"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onSubmit={handleSubmitNumber}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_190px]">
              <div className="relative">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                  Flight Number (Airline Prefix + Digits)
                </label>
                <div className="relative flex items-center">
                  <Hash className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#38BDF8]/80" />
                  <input
                    type="text"
                    value={flightNumber}
                    onFocus={() => setShowAirlineHints(true)}
                    onBlur={() => setTimeout(() => setShowAirlineHints(false), 150)}
                    onChange={(e) => {
                      setFlightNumber(e.target.value.toUpperCase());
                      if (validationError) setValidationError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setShowAirlineHints(false);
                      }
                    }}
                    placeholder="e.g. AI840, 6E 409, QP1205"
                    className="w-full rounded-xl border border-slate-700/70 bg-[#080D1A]/90 py-2.5 pl-10 pr-9 font-mono-code text-sm font-semibold uppercase text-[#F5F7FF] placeholder:font-sans placeholder:normal-case placeholder:font-normal placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
                  />
                  {flightNumber && (
                    <button
                      type="button"
                      onClick={() => setFlightNumber('')}
                      aria-label="Clear flight number"
                      className="absolute right-2.5 rounded-lg p-1 text-[#A7B3C8] hover:bg-slate-800 hover:text-[#F5F7FF]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {shouldShowAirlineHints && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-slate-700/80 bg-[#0D1628] p-2 shadow-2xl">
                    <div className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                      Airline Prefix Suggestions
                    </div>
                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                      {matchingPrefixes.map((p) => (
                        <button
                          key={p.code}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setFlightNumber(`${p.code} `);
                            setShowAirlineHints(false);
                          }}
                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-[#111D32]"
                        >
                          <span className="truncate text-[#F5F7FF]">{p.name}</span>
                          <span className="ml-1.5 font-mono-code font-bold text-[#38BDF8]">
                            {p.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#A7B3C8]">
                  Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#38BDF8]/80" />
                  <input
                    type="date"
                    value={flightDate}
                    onChange={(e) => setFlightDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/70 bg-[#080D1A]/90 py-2.5 pl-9 pr-3 text-sm font-medium text-[#F5F7FF] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
                  />
                </div>
              </div>
            </div>

            {validationError && (
              <p className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#FCA5A5]">
                {validationError}
              </p>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#0284C7] px-5 py-3 text-sm font-bold text-[#080D1A] shadow-[0_10px_25px_-10px_rgba(56,189,248,0.6)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>{loading ? 'Tracking Flight...' : 'Track Flight Status'}</span>
              </button>

              {flightNumber && (
                <button
                  type="button"
                  onClick={handleClearCurrent}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0D1628] px-4 py-3 text-xs font-semibold text-[#A7B3C8] transition hover:border-slate-600 hover:text-[#F5F7FF]"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-[#A7B3C8]">
              <span className="text-[11px] text-slate-400">Try:</span>
              {['AI840', '6E409', 'QP1205', '6E2045'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => quickFlight(code)}
                  className="rounded-lg border border-slate-700/70 bg-[#0D1628] px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
                >
                  {code}
                </button>
              ))}
              {recentFlights.slice(0, 3).map((code) => (
                <button
                  key={`rec-${code}`}
                  type="button"
                  onClick={() => quickFlight(code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
                >
                  <Clock className="h-3 w-3" />
                  {code}
                </button>
              ))}
            </div>
          </motion.form>
        )}

        {activeMode === 'airport' && (
          <motion.form
            key="form-airport"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onSubmit={handleSubmitAirport}
            className="space-y-4"
          >
            <AirportAutocomplete
              label="Airport Code or City"
              placeholder="Type airport name or IATA code (e.g. HYD, DEL, BOM)"
              value={hubAirport}
              recentAirports={recentAirports}
              onSelect={(airport) => {
                setHubAirport(airport);
                if (validationError) setValidationError('');
              }}
            />

            {validationError && (
              <p className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-medium text-[#FCA5A5]">
                {validationError}
              </p>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#0284C7] px-5 py-3 text-sm font-bold text-[#080D1A] shadow-[0_10px_25px_-10px_rgba(56,189,248,0.6)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Building2 className="h-4 w-4" />
                )}
                <span>{loading ? 'Loading Airport Board...' : 'Open Airport Dashboard'}</span>
              </button>

              {hubAirport && (
                <button
                  type="button"
                  onClick={handleClearCurrent}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0D1628] px-4 py-3 text-xs font-semibold text-[#A7B3C8] transition hover:border-slate-600 hover:text-[#F5F7FF]"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-[#A7B3C8]">
              <span className="text-[11px] text-slate-400">Major hubs:</span>
              {['HYD', 'DEL', 'BOM', 'BLR', 'MAA', 'CCU'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => quickAirport(code)}
                  className="rounded-lg border border-slate-700/70 bg-[#0D1628] px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
                >
                  {code}
                </button>
              ))}
              {recentAirports
                .filter((c) => !['HYD', 'DEL', 'BOM', 'BLR', 'MAA', 'CCU'].includes(c))
                .slice(0, 3)
                .map((code) => (
                  <button
                    key={`hub-${code}`}
                    type="button"
                    onClick={() => quickAirport(code)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
                  >
                    <Clock className="h-3 w-3" />
                    {code}
                  </button>
                ))}
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
