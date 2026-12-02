import { MINUTES_PER_DAY, MAX_BOOKING_MINUTES } from '../data';

/** minutes → "HH:MM" */
export function formatTime(minutes: number): string {
  const m = Math.max(0, Math.min(MINUTES_PER_DAY, Math.round(minutes)));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** "HH:MM" → minutes, or null when unparseable */
export function parseTime(value: string, allowEndOfDay = false): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (allowEndOfDay && h === 24 && m === 0) return MINUTES_PER_DAY;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/** Return a full preset slot starting strictly after now, or null if it cannot fit today. */
export function getNextPreset(currentTime: number, duration: number): { start: number; end: number } | null {
  if (!Number.isInteger(currentTime) || currentTime < 0 || currentTime >= MINUTES_PER_DAY ||
      !Number.isInteger(duration) || duration <= 0 || duration > MAX_BOOKING_MINUTES) return null;
  const start = (Math.floor(currentTime / 15) + 1) * 15;
  const end = start + duration;
  return end <= MINUTES_PER_DAY ? { start, end } : null;
}
