// Time/formatting helpers used across the app.

const rtf = typeof Intl !== 'undefined' && Intl.RelativeTimeFormat
  ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  : null;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Returns a human relative string for an ISO timestamp.
 * Past dates: "5 minutes ago", "3 hours ago", "yesterday"
 * Future dates: "in 5 minutes", "tomorrow"
 * Falls back to a localized date for anything > 7 days away.
 */
export function formatRelative(iso: string | Date, now: number = Date.now()): string {
  const date = typeof iso === 'string' ? new Date(iso).getTime() : iso.getTime();
  if (!Number.isFinite(date)) return '';
  const diff = date - now;
  const abs = Math.abs(diff);

  if (abs < 30_000) return diff >= 0 ? 'in a moment' : 'just now';
  if (!rtf) return new Date(date).toLocaleString();

  if (abs < HOUR) return rtf.format(Math.round(diff / MINUTE), 'minute');
  if (abs < DAY) return rtf.format(Math.round(diff / HOUR), 'hour');
  if (abs < 7 * DAY) return rtf.format(Math.round(diff / DAY), 'day');

  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Compact relative time: "5m", "3h", "2d", or short date.
 * Useful for tight UI slots like task rows.
 */
export function formatRelativeCompact(iso: string | Date, now: number = Date.now()): string {
  const date = typeof iso === 'string' ? new Date(iso).getTime() : iso.getTime();
  if (!Number.isFinite(date)) return '';
  const diff = date - now;
  const abs = Math.abs(diff);
  const sign = diff < 0 ? '' : 'in ';
  const suffix = diff < 0 ? ' ago' : '';

  if (abs < MINUTE) return diff >= 0 ? 'now' : 'now';
  if (abs < HOUR) return `${sign}${Math.round(abs / MINUTE)}m${suffix}`;
  if (abs < DAY) return `${sign}${Math.round(abs / HOUR)}h${suffix}`;
  if (abs < 7 * DAY) return `${sign}${Math.round(abs / DAY)}d${suffix}`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Returns whether a due date is overdue (past).
 */
export function isOverdue(iso: string | undefined, now: number = Date.now()): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < now;
}

export interface SLAStatus {
  remainingMs: number;
  totalMs: number;
  pct: number; // 0 to 1, where 1 = breached
  breached: boolean;
  text: string;
  /** 'safe' (<70%), 'warn' (70–100%), 'breach' (>=100%) */
  level: 'safe' | 'warn' | 'breach';
}

export function getSlaStatus(
  startedAt: string,
  durationMinutes: number,
  now: number = Date.now()
): SLAStatus {
  const startMs = new Date(startedAt).getTime();
  const totalMs = durationMinutes * MINUTE;
  const elapsed = now - startMs;
  const remainingMs = Math.max(0, totalMs - elapsed);
  const pct = Math.min(1, elapsed / totalMs);
  const breached = elapsed >= totalMs;

  let text: string;
  if (breached) {
    const overBy = elapsed - totalMs;
    text = `SLA breached ${formatDuration(overBy)} ago`;
  } else {
    text = `${formatDuration(remainingMs)} left`;
  }

  const level: SLAStatus['level'] = breached ? 'breach' : pct >= 0.7 ? 'warn' : 'safe';

  return { remainingMs, totalMs, pct, breached, text, level };
}

function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / MINUTE);
  if (totalMin < 60) return `${totalMin}m`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

/** SLA presets (in minutes), surfaced to the user when starting an SLA timer. */
export const SLA_PRESETS: { label: string; minutes: number }[] = [
  { label: '1 hour', minutes: 60 },
  { label: '4 hours', minutes: 240 },
  { label: '8 hours', minutes: 480 },
  { label: '24 hours', minutes: 1440 },
  { label: '3 days', minutes: 4320 },
];
