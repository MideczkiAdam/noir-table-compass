import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { reservationService } from "@/services/reservationService";
import { tableService } from "@/services/tableService";
import type { CreateReservationInput } from "@/types";

export const layoutQuery = queryOptions({
  queryKey: ["layout"],
  queryFn: () => tableService.getLayout(),
  staleTime: Infinity,
});

export const availabilityQuery = (date: string, time: string) =>
  queryOptions({
    queryKey: ["availability", date, time],
    queryFn: () => tableService.getAvailability(date, time),
    staleTime: 0,
  });

export const myReservationsQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["reservations", "mine", userId ?? "anonymous"],
    queryFn: () => reservationService.listMine(),
    enabled: userId !== undefined,
  });

export function useLayout() {
  return useQuery(layoutQuery);
}

export function useAvailability(date: string | null, time: string | null) {
  return useQuery({
    ...availabilityQuery(date ?? "", time ?? ""),
    enabled: Boolean(date && time),
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReservationInput) => reservationService.create(input),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["availability"] }),
        queryClient.invalidateQueries({ queryKey: ["reservations"] }),
      ]),
  });
}

export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reservationService.cancel(id),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["availability"] }),
        queryClient.invalidateQueries({ queryKey: ["reservations"] }),
      ]),
  });
}
