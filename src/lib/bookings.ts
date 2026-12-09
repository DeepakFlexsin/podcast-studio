import "server-only";
import { db } from "@/lib/db";
import { todayIST } from "@/lib/validation";
import { overlaps, toRange } from "@/lib/booking-slots";

export type BusySlot = { date: string; start: string | null; end: string | null };

/** Confirmed bookings for a creator from today on: those times can't be booked again. */
export async function getBusySlots(talentId: string): Promise<BusySlot[]> {
  const rows = await db.booking.findMany({
    where: { talentId, status: "confirmed", eventDate: { gte: new Date(`${todayIST()}T00:00:00.000Z`) } },
    select: { eventDate: true, startTime: true, endTime: true },
    orderBy: [{ eventDate: "asc" }, { startTime: "asc" }],
  });
  return rows.map((r) => ({ date: r.eventDate.toISOString().slice(0, 10), start: r.startTime, end: r.endTime }));
}

/** The confirmed booking (if any) that clashes with this creator/date/time. */
export async function findClash(talentId: string, eventDate: Date, start: string | null, end: string | null, excludeId?: string) {
  const sameDay = await db.booking.findMany({
    where: { talentId, eventDate, status: "confirmed", ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { id: true, startTime: true, endTime: true },
  });
  const want = toRange(start, end);
  return sameDay.find((b) => overlaps(want, toRange(b.startTime, b.endTime))) ?? null;
}
