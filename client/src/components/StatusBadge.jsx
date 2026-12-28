import { getStatusTheme } from '../utils/formatTime.js';

export default function StatusBadge({ status, delayMinutes = 0, size = 'sm' }) {
  const theme = getStatusTheme(status);
  const showDelay = delayMinutes >= 5 && status !== 'Cancelled';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        size === 'lg' ? 'px-3.5 py-1 text-xs sm:text-sm' : 'px-2.5 py-0.5 text-[11px]'
      } ${theme.badge}`}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        {theme.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${theme.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${theme.dot}`} />
      </span>
      <span>{status || 'Scheduled'}</span>
      {showDelay && (
        <span className="font-mono-code text-[10px] opacity-90">+{delayMinutes}m</span>
      )}
    </span>
  );
}
