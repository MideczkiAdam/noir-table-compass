import { BOOKING } from "@/data/restaurant";

/** "18:30" -> 1110 */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":");
  return Number(hours ?? 0) * 60 + Number(minutes ?? 0);
}

export function minutesToTime(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Every arrival time a guest can pick, in order. */
export function getTimeSlots(): string[] {
  const slots: string[] = [];
  const end = timeToMinutes(BOOKING.lastSlot);
  for (let t = timeToMinutes(BOOKING.firstSlot); t <= end; t += BOOKING.slotStepMinutes) {
    slots.push(minutesToTime(t));
  }
  return slots;
}

/**
 * Two reservations collide when they are on the same day and their
 * (slotDurationMinutes long) stays overlap.
 */
export function slotsOverlap(
  a: { date: string; time: string },
  b: { date: string; time: string },
  durationMinutes: number = BOOKING.slotDurationMinutes,
): boolean {
  if (a.date !== b.date) return false;
  return Math.abs(timeToMinutes(a.time) - timeToMinutes(b.time)) < durationMinutes;
}

export function getSlotEnd(time: string): string {
  return minutesToTime(timeToMinutes(time) + BOOKING.slotDurationMinutes);
}

/** Local calendar date as yyyy-MM-dd (never use toISOString: it shifts to UTC). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-");
  return new Date(Number(y ?? 1970), Number(m ?? 1) - 1, Number(d ?? 1));
}

/** Start of the reservation as a local Date. */
export function reservationStart(reservation: { date: string; time: string }): Date {
  const date = fromDateKey(reservation.date);
  date.setMinutes(timeToMinutes(reservation.time));
  return date;
}
