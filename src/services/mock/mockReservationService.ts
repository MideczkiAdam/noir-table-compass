import { TABLES } from "@/data/layout";
import { mergedCapacity } from "@/lib/assignTables";
import type { Reservation, User } from "@/types";

import { ServiceError } from "../errors";
import type { ReservationService } from "../reservationService";
import { getStoredSession } from "../sessionStore";
import { delay, getStoredReservations, newId, saveReservations } from "./mockDb";
import { getOccupiedTableIds } from "./mockTableService";

function requireUser(): User {
  const session = getStoredSession();
  if (!session) {
    throw new ServiceError("UNAUTHORIZED", "A művelethez be kell jelentkeznie.");
  }
  return session.user;
}

export const mockReservationService: ReservationService = {
  async listMine() {
    await delay();
    const user = requireUser();
    return getStoredReservations().filter((reservation) => reservation.userId === user.id);
  },

  async create(input) {
    await delay(500);
    const user = requireUser();

    const tables = TABLES.filter((table) => input.tableIds.includes(table.id));
    const valid =
      tables.length === input.tableIds.length &&
      tables.length > 0 &&
      tables.every((table) => table.sectionId === input.sectionId) &&
      mergedCapacity(tables) >= input.partySize;
    if (!valid) {
      throw new ServiceError("VALIDATION", "A foglalás adatai érvénytelenek.");
    }

    // The double-booking guard: re-check right before saving.
    const occupied = new Set(getOccupiedTableIds(input.date, input.time));
    if (input.tableIds.some((tableId) => occupied.has(tableId))) {
      throw new ServiceError(
        "TABLE_TAKEN",
        "Közben valaki lefoglalta az asztalt. Kérjük, válasszon újra szekciót.",
      );
    }

    const reservation: Reservation = {
      id: newId("res"),
      userId: user.id,
      date: input.date,
      time: input.time,
      partySize: input.partySize,
      sectionId: input.sectionId,
      tableIds: [...input.tableIds],
      status: "active",
      createdAt: new Date().toISOString(),
    };
    saveReservations([...getStoredReservations(), reservation]);
    return reservation;
  },

  async cancel(id) {
    await delay();
    const user = requireUser();
    const all = getStoredReservations();
    const target = all.find((reservation) => reservation.id === id && reservation.userId === user.id);
    if (!target) {
      throw new ServiceError("NOT_FOUND", "A foglalás nem található.");
    }
    const cancelled: Reservation = { ...target, status: "cancelled" };
    saveReservations(all.map((reservation) => (reservation.id === id ? cancelled : reservation)));
    return cancelled;
  },
};
