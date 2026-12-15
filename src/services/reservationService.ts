import type { CreateReservationInput, Reservation } from "@/types";

import { mockReservationService } from "./mock/mockReservationService";

/**
 * Contract for bookings. All calls act on the signed-in guest
 * (the real API reads the user from the JWT).
 *
 * Real API mapping:
 *   listMine -> GET    /reservations/mine
 *   create   -> POST   /reservations          (409 when a table was taken meanwhile)
 *   cancel   -> DELETE /reservations/{id}     (or PATCH status)
 */
export interface ReservationService {
  listMine(): Promise<Reservation[]>;
  /** Throws ServiceError("TABLE_TAKEN") when one of the tables is no longer free. */
  create(input: CreateReservationInput): Promise<Reservation>;
  cancel(id: string): Promise<Reservation>;
}

// Swap this line for the real implementation. See README.
export const reservationService: ReservationService = mockReservationService;
