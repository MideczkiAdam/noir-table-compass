import { LAYOUT } from "@/data/layout";
import { slotsOverlap } from "@/lib/timeSlots";

import type { TableService } from "../tableService";
import { delay, getActiveReservationsOn } from "./mockDb";

export function getOccupiedTableIds(date: string, time: string): string[] {
  const occupied = new Set<string>();
  for (const reservation of getActiveReservationsOn(date)) {
    if (!slotsOverlap(reservation, { date, time })) continue;
    for (const tableId of reservation.tableIds) occupied.add(tableId);
  }
  return [...occupied];
}

export const mockTableService: TableService = {
  async getLayout() {
    await delay(150);
    return LAYOUT;
  },

  async getAvailability(date, time) {
    await delay();
    return { date, time, occupiedTableIds: getOccupiedTableIds(date, time) };
  },
};
