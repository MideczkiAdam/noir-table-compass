import type { Availability, RestaurantLayout } from "@/types";

import { mockTableService } from "./mock/mockTableService";

/**
 * Contract for the room and its availability.
 *
 * Real API mapping:
 *   getLayout       -> GET /layout
 *   getAvailability -> GET /tables/availability?date=yyyy-MM-dd&time=HH:mm
 */
export interface TableService {
  getLayout(): Promise<RestaurantLayout>;
  /** Tables that are already booked for a stay overlapping the given arrival time. */
  getAvailability(date: string, time: string): Promise<Availability>;
}

// Swap this line for the real implementation. See README.
export const tableService: TableService = mockTableService;
