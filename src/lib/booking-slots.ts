/** Booking time slots: 30-minute steps, stored as "HH:MM" (24h, India time). Safe on client and server. */

export const SLOT_MINUTES = 30;
const DAY = 24 * 60;

/** "00:00", "00:30", … "23:30" (start times). */
export const START_SLOTS = Array.from({ length: DAY / SLOT_MINUTES }, (_, i) => toHHMM(i * SLOT_MINUTES));
/** "00:30", … "23:30", "24:00" (end times; 24:00 = midnight). */
export const END_SLOTS = Array.from({ length: DAY / SLOT_MINUTES }, (_, i) => toHHMM((i + 1) * SLOT_MINUTES));

export const TIME_RE = /^([01]\d|2[0-4]):(00|30)$/;

export function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function toHHMM(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** "17:30" → "5:30 PM", "24:00" → "12:00 AM (midnight)". */
export function fmtTime(t: string) {
  const min = toMinutes(t);
  if (min === DAY) return "12:00 AM (midnight)";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function fmtTimeRange(start?: string | null, end?: string | null) {
  return start && end ? `${fmtTime(start)} – ${fmtTime(end)}` : null;
}

export type BusyRange = { start: number; end: number };

/** A confirmed booking without times blocks the whole day. */
export function toRange(start?: string | null, end?: string | null): BusyRange {
  return start && end ? { start: toMinutes(start), end: toMinutes(end) } : { start: 0, end: DAY };
}

export const overlaps = (a: BusyRange, b: BusyRange) => a.start < b.end && b.start < a.end;

/** Minutes since midnight right now, India time. */
export function nowMinutesIST() {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}
