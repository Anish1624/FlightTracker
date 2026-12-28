import {
  AlertTriangle,
  Clock,
  Plane,
  SearchX,
  WifiOff,
  ServerCrash,
  RefreshCw,
} from 'lucide-react';

export function ErrorState({ error, errorCode, onRetry }) {
  let Icon = AlertTriangle;
  let title = 'Unable to load flight data';
  let hint = 'Please verify your input and try again.';

  if (errorCode === 'NETWORK_ERROR') {
    Icon = WifiOff;
    title = 'Connection error';
    hint = 'Make sure your internet connection is active and the backend server is running.';
  } else if (errorCode === 'RATE_LIMIT') {
    Icon = Clock;
    title = 'API request limit reached';
    hint = 'The AirLabs API quota or rate limit was reached. Please wait a bit before retrying.';
  } else if (errorCode === 'AIRPORT_NOT_FOUND' || errorCode === 'VALIDATION_ERROR') {
    Icon = SearchX;
    title = 'Check your search input';
    hint = 'Use a valid 3-letter IATA airport code (e.g. HYD, DEL) or flight number (e.g. AI840).';
  } else if (errorCode === 'UPSTREAM_ERROR' || errorCode === 'UPSTREAM_TIMEOUT' || errorCode === 'API_KEY_INVALID') {
    Icon = ServerCrash;
    title = 'Aviation data service unavailable';
    hint = 'The upstream aviation API returned an error or timed out.';
  }

  return (
    <div className="rounded-2xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-5 text-[#F5F7FF]">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EF4444]/15 text-[#F87171]">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[#F5F7FF] sm:text-base">{title}</h3>
          <p className="mt-1 text-xs text-[#FCA5A5] sm:text-sm">{error}</p>
          <p className="mt-1.5 text-xs text-[#A7B3C8]">{hint}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-600/60 bg-[#111D32] px-3 py-1.5 text-xs font-semibold text-[#F5F7FF] transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try again</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title = 'No matching flights found', message }) {
  return (
    <div className="glass-panel rounded-2xl p-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700/60 bg-[#0D1628] text-[#38BDF8]">
        <Plane className="h-6 w-6 opacity-80" />
      </div>
      <h3 className="text-base font-bold text-[#F5F7FF]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#A7B3C8] sm:text-sm">
        {message}
      </p>
    </div>
  );
}
