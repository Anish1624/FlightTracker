// Helpers to display every flight time clearly in Indian Standard Time (IST)
// and keep status colors consistent across the entire app.

/**
 * Returns today's YYYY-MM-DD string in IST (UTC+5:30).
 */
export function getTodayIstDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Format an ISO UTC timestamp as 24-hour IST time, e.g. "14:30 IST".
 */
export function formatIstTime(isoString, includeLabel = true) {
  if (!isoString) return 'TBA';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return 'TBA';

  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ms));

  return includeLabel ? `${formatted} IST` : formatted;
}

/**
 * Format an ISO UTC timestamp as a friendly IST date, e.g. "08 Dec".
 */
export function formatIstShortDate(isoString) {
  if (!isoString) return '';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return '';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
  }).format(new Date(ms));
}

/**
 * Format a Date object (like "last updated") in IST, e.g. "18:45:12 IST".
 */
export function formatClockIst(dateObj) {
  if (!dateObj) return '';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dateObj) + ' IST'
  );
}

/**
 * Consistent color badges:
 * - On Time / Landed: Green
 * - Delayed: Orange
 * - Cancelled: Red
 * - Departed: Blue
 */
export function getStatusTheme(status) {
  switch (status) {
    case 'On Time':
    case 'Landed':
      return {
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-500',
        banner: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      };
    case 'Delayed':
      return {
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        dot: 'bg-amber-500',
        banner: 'bg-amber-50 border-amber-200 text-amber-900',
      };
    case 'Cancelled':
      return {
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
        dot: 'bg-rose-500',
        banner: 'bg-rose-50 border-rose-200 text-rose-900',
      };
    case 'Departed':
      return {
        badge: 'bg-sky-100 text-sky-800 border-sky-200',
        dot: 'bg-sky-500',
        banner: 'bg-sky-50 border-sky-200 text-sky-900',
      };
    default:
      return {
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
        banner: 'bg-slate-50 border-slate-200 text-slate-800',
      };
  }
}
