// Helpers for formatting timestamps in IST and styling status indicators consistently
// across the Dark Night theme.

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
 * Format an ISO UTC timestamp as 24-hour IST time, e.g. "14:30 IST" or "14:30".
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
 * Format an ISO UTC timestamp as a friendly IST date, e.g. "28 Dec 2026" or "28 Dec".
 */
export function formatIstShortDate(isoString, includeYear = false) {
  if (!isoString) return '';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return '';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(new Date(ms));
}

/**
 * Format a Date object in IST, e.g. "19:15:12 IST".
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
 * Format flight duration in minutes into "2h 15m".
 */
export function formatDuration(minutes) {
  const mins = Number(minutes);
  if (!Number.isFinite(mins) || mins <= 0) return null;
  const hrs = Math.floor(mins / 60);
  const rem = Math.round(mins % 60);
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

/**
 * Dark-night status themes for all 7 canonical flight statuses:
 * Scheduled, Boarding, Departed, In Air, Landed, Delayed, Cancelled
 */
export function getStatusTheme(status) {
  switch (status) {
    case 'Landed':
      return {
        badge: 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/35',
        dot: 'bg-[#22C55E]',
        pulse: false,
        banner: 'border-[#22C55E]/30 bg-gradient-to-br from-[#22C55E]/12 via-[#111D32] to-[#0D1628]',
        text: 'text-[#4ADE80]',
      };
    case 'In Air':
      return {
        badge: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/40',
        dot: 'bg-[#38BDF8]',
        pulse: true,
        banner: 'border-[#38BDF8]/35 bg-gradient-to-br from-[#38BDF8]/14 via-[#111D32] to-[#0D1628]',
        text: 'text-[#38BDF8]',
      };
    case 'Departed':
      return {
        badge: 'bg-[#38BDF8]/12 text-[#7DD3FC] border-[#38BDF8]/30',
        dot: 'bg-[#38BDF8]',
        pulse: true,
        banner: 'border-[#38BDF8]/30 bg-gradient-to-br from-[#38BDF8]/12 via-[#111D32] to-[#0D1628]',
        text: 'text-[#7DD3FC]',
      };
    case 'Boarding':
      return {
        badge: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/35',
        dot: 'bg-[#F59E0B]',
        pulse: true,
        banner: 'border-[#F59E0B]/30 bg-gradient-to-br from-[#F59E0B]/12 via-[#111D32] to-[#0D1628]',
        text: 'text-[#FBBF24]',
      };
    case 'Delayed':
      return {
        badge: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/40',
        dot: 'bg-[#F59E0B]',
        pulse: false,
        banner: 'border-[#F59E0B]/35 bg-gradient-to-br from-[#F59E0B]/14 via-[#111D32] to-[#0D1628]',
        text: 'text-[#FBBF24]',
      };
    case 'Cancelled':
      return {
        badge: 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/40',
        dot: 'bg-[#EF4444]',
        pulse: false,
        banner: 'border-[#EF4444]/35 bg-gradient-to-br from-[#EF4444]/14 via-[#111D32] to-[#0D1628]',
        text: 'text-[#F87171]',
      };
    case 'Scheduled':
    default:
      return {
        badge: 'bg-slate-400/12 text-[#CBD5E1] border-slate-400/25',
        dot: 'bg-[#38BDF8]',
        pulse: false,
        banner: 'border-[#38BDF8]/25 bg-gradient-to-br from-[#38BDF8]/10 via-[#111D32] to-[#0D1628]',
        text: 'text-[#F5F7FF]',
      };
  }
}
