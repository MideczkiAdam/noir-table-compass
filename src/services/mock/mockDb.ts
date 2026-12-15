import { fromDateKey, toDateKey } from "@/lib/timeSlots";
import type { Reservation, User } from "@/types";

/**
 * A tiny fake database in localStorage. Only the mock services import this file;
 * delete the whole `mock` folder once the real API is wired in.
 */

export interface StoredUser extends User {
  /** Mock only: a real backend stores a salted hash and never returns it. */
  password: string;
}

const USERS_KEY = "foglalas.mock.users";
const RESERVATIONS_KEY = "foglalas.mock.reservations";
const SEEDED_KEY = "foglalas.mock.seeded";

export const DEMO_USER: StoredUser = {
  id: "user-demo",
  name: "Kovács Anna",
  email: "demo@noir.hu",
  phone: "+36 30 123 4567",
  password: "Demo1234",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function daysFromToday(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

function ensureSeeded(): void {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(SEEDED_KEY)) return;
  write<StoredUser[]>(USERS_KEY, [DEMO_USER]);
  const now = new Date().toISOString();
  write<Reservation[]>(RESERVATIONS_KEY, [
    {
      id: "res-demo-past",
      userId: DEMO_USER.id,
      date: daysFromToday(-9),
      time: "19:00",
      partySize: 4,
      sectionId: "I",
      tableIds: ["I-2"],
      status: "active",
      createdAt: now,
    },
    {
      id: "res-demo-upcoming",
      userId: DEMO_USER.id,
      date: daysFromToday(3),
      time: "18:30",
      partySize: 7,
      sectionId: "III",
      tableIds: ["III-2", "III-3"],
      status: "active",
      createdAt: now,
    },
  ]);
  window.localStorage.setItem(SEEDED_KEY, "1");
}

export function getUsers(): StoredUser[] {
  ensureSeeded();
  return read<StoredUser[]>(USERS_KEY, []);
}

export function saveUsers(users: StoredUser[]): void {
  write(USERS_KEY, users);
}

export function getStoredReservations(): Reservation[] {
  ensureSeeded();
  return read<Reservation[]>(RESERVATIONS_KEY, []);
}

export function saveReservations(reservations: Reservation[]): void {
  write(RESERVATIONS_KEY, reservations);
}

/**
 * Bookings of "other guests", generated for every day so the floor plan never
 * looks empty. The busiest moment is dinner (18:00–19:30); weekends are fuller.
 */
const OTHER_GUESTS: ReadonlyArray<{ time: string; tableIds: string[]; weekendOnly?: true }> = [
  { time: "12:00", tableIds: ["I-1", "III-3", "IV-2", "V-2", "II-1"] },
  { time: "13:00", tableIds: ["V-5", "IV-4", "III-1"] },
  { time: "13:00", tableIds: ["I-2", "I-4", "V-6", "IV-1"], weekendOnly: true },
  { time: "18:00", tableIds: ["I-1", "I-2", "III-3", "III-4", "IV-2", "V-5", "V-6"] },
  { time: "18:30", tableIds: ["II-1", "II-2", "II-3", "IV-1"] },
  { time: "19:00", tableIds: ["V-2", "V-3", "IV-5", "III-1"] },
  { time: "19:00", tableIds: ["I-3", "I-4", "V-1", "V-4", "IV-3", "IV-4"], weekendOnly: true },
];

export function getOtherGuestsReservations(date: string): Reservation[] {
  const day = fromDateKey(date).getDay();
  const isWeekend = day === 0 || day === 5 || day === 6;
  return OTHER_GUESTS.filter((entry) => isWeekend || !entry.weekendOnly).flatMap((entry) =>
    entry.tableIds.map((tableId) => ({
      id: `seed-${date}-${entry.time}-${tableId}`,
      userId: "other-guest",
      date,
      time: entry.time,
      partySize: 2,
      sectionId: (tableId.split("-")[0] ?? "I") as Reservation["sectionId"],
      tableIds: [tableId],
      status: "active" as const,
      createdAt: date,
    })),
  );
}

/** Every active booking that can block a table on the given day. */
export function getActiveReservationsOn(date: string): Reservation[] {
  const stored = getStoredReservations().filter(
    (reservation) => reservation.date === date && reservation.status === "active",
  );
  return [...stored, ...getOtherGuestsReservations(date)];
}

/** Fake network latency so loading states are visible. */
export function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function newId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${prefix}-${random}`;
}
