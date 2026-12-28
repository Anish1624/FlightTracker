import { useState } from 'react';
import { Search, ArrowLeftRight, Calendar, Hash, Route } from 'lucide-react';
import AirportAutocomplete from './AirportAutocomplete.jsx';
import { AIRPORTS } from '../data/airports.js';
import { getTodayIstDate } from '../utils/formatTime.js';

export default function SearchTabs({
  onSearchNumber,
  onSearchRoute,
  onTabChange,
  loading,
}) {
  const [activeTab, setActiveTab] = useState('number'); // 'number' | 'route'
  const [flightNumber, setFlightNumber] = useState('');
  const [fromAirport, setFromAirport] = useState(null);
  const [toAirport, setToAirport] = useState(null);
  const [date, setDate] = useState(getTodayIstDate);
  const [validationError, setValidationError] = useState('');

  function handleTabSwitch(tab) {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setValidationError('');
    if (onTabChange) onTabChange();
  }

  function handleSwapAirports() {
    const prevFrom = fromAirport;
    setFromAirport(toAirport);
    setToAirport(prevFrom);
    setValidationError('');
  }

  function handleSubmitNumber(e) {
    e.preventDefault();
    const trimmed = flightNumber.trim();
    if (!trimmed) {
      setValidationError('Please enter a flight number (for example: 6E 2045).');
      return;
    }
    if (!date) {
      setValidationError('Please pick a travel date.');
      return;
    }
    setValidationError('');
    onSearchNumber(trimmed, date);
  }

  function handleSubmitRoute(e) {
    e.preventDefault();
    if (!fromAirport) {
      setValidationError('Please select a departure airport (for example: Delhi or DEL).');
      return;
    }
    if (!toAirport) {
      setValidationError('Please select a destination airport (for example: Mumbai or BOM).');
      return;
    }
    if (fromAirport.iata === toAirport.iata) {
      setValidationError('Source and destination airports must be different.');
      return;
    }
    if (!date) {
      setValidationError('Please pick a travel date.');
      return;
    }
    setValidationError('');
    onSearchRoute(fromAirport.iata, toAirport.iata, date);
  }

  function quickSearchNumber(code) {
    setActiveTab('number');
    setFlightNumber(code);
    setValidationError('');
    onSearchNumber(code, date);
  }

  function quickSearchRoute(fromCode, toCode) {
    const f = AIRPORTS.find((a) => a.iata === fromCode) || null;
    const t = AIRPORTS.find((a) => a.iata === toCode) || null;
    setActiveTab('route');
    setFromAirport(f);
    setToAirport(t);
    setValidationError('');
    if (f && t) {
      onSearchRoute(f.iata, t.iata, date);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      {/* Mode Switcher Tabs */}
      <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => handleTabSwitch('number')}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'number'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Hash className="h-4 w-4" />
          <span>Flight Number</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch('route')}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'route'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Route className="h-4 w-4" />
          <span>By Route</span>
        </button>
      </div>

      {/* Tab 1: Search by Flight Number */}
      {activeTab === 'number' && (
        <form onSubmit={handleSubmitNumber} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Flight Number
              </label>
              <input
                type="text"
                value={flightNumber}
                onChange={(e) => {
                  setFlightNumber(e.target.value.toUpperCase());
                  if (validationError) setValidationError('');
                }}
                placeholder="e.g. 6E 2045 or AI 865"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold uppercase text-slate-900 placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          {validationError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {validationError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Checking live status...' : 'Check Flight Status'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
            <span>Try:</span>
            <button
              type="button"
              onClick={() => quickSearchNumber('6E 2045')}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              6E 2045
            </button>
            <button
              type="button"
              onClick={() => quickSearchNumber('AI 865')}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              AI 865
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Search by Route */}
      {activeTab === 'route' && (
        <form onSubmit={handleSubmitRoute} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            <AirportAutocomplete
              label="From"
              placeholder="City or code (e.g. DEL)"
              value={fromAirport}
              onSelect={(airport) => {
                setFromAirport(airport);
                if (validationError) setValidationError('');
              }}
            />

            <div className="flex justify-center sm:pb-1">
              <button
                type="button"
                onClick={handleSwapAirports}
                title="Swap source and destination"
                aria-label="Swap source and destination"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <AirportAutocomplete
              label="To"
              placeholder="City or code (e.g. BOM)"
              value={toAirport}
              onSelect={(airport) => {
                setToAirport(airport);
                if (validationError) setValidationError('');
              }}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Travel Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {validationError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {validationError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Finding flights...' : 'Find Flights on Route'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
            <span>Popular routes:</span>
            <button
              type="button"
              onClick={() => quickSearchRoute('DEL', 'BOM')}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              DEL → BOM
            </button>
            <button
              type="button"
              onClick={() => quickSearchRoute('BOM', 'BLR')}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              BOM → BLR
            </button>
            <button
              type="button"
              onClick={() => quickSearchRoute('DEL', 'HYD')}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              DEL → HYD
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
