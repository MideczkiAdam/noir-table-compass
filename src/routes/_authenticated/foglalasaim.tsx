import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/reservation/ErrorState";
import { ReservationCard } from "@/components/reservation/ReservationCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { myReservationsQuery, useCancelReservation, useLayout } from "@/hooks/useReservations";
import { reservationStart } from "@/lib/timeSlots";
import { getErrorMessage } from "@/services/errors";
import type { Reservation } from "@/types";

export const Route = createFileRoute("/_authenticated/foglalasaim")({
  head: () => ({
    meta: [
      { title: "Foglalásaim – NOIR" },
      { name: "description", content: "Közelgő és korábbi asztalfoglalásai egy helyen." },
      { property: "og:title", content: "Foglalásaim – NOIR" },
      { property: "og:description", content: "Közelgő és korábbi asztalfoglalásai egy helyen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyReservationsPage,
});

const byStart = (a: Reservation, b: Reservation) =>
  reservationStart(a).getTime() - reservationStart(b).getTime();

function MyReservationsPage() {
  const { user } = useAuth();
  const reservationsQuery = useQuery(myReservationsQuery(user?.id));
  const layoutQuery = useLayout();
  const cancelReservation = useCancelReservation();

  const now = Date.now();
  const all = reservationsQuery.data ?? [];
  const isUpcoming = (reservation: Reservation) =>
    reservation.status === "active" && reservationStart(reservation).getTime() >= now;
  const upcoming = all.filter(isUpcoming).sort(byStart);
  const past = all.filter((reservation) => !isUpcoming(reservation)).sort((a, b) => byStart(b, a));

  const handleCancel = (id: string) => {
    cancelReservation.mutate(id, {
      onSuccess: () => toast.success("A foglalást lemondtuk."),
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };

  const renderList = (items: Reservation[], areUpcoming: boolean) => (
    <ul className="space-y-4">
      {items.map((reservation) => (
        <li key={reservation.id}>
          <ReservationCard
            reservation={reservation}
            layout={layoutQuery.data}
            upcoming={areUpcoming}
            cancelling={cancelReservation.isPending && cancelReservation.variables === reservation.id}
            onCancel={handleCancel}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold sm:text-4xl">Foglalásaim</h1>
          <p className="mt-2 text-muted-foreground">
            Itt látja közelgő és korábbi foglalásait, a kiosztott szekcióval és asztallal.
          </p>
        </div>
        <Button asChild>
          <Link to="/foglalas">
            <CalendarPlus aria-hidden />
            Új foglalás
          </Link>
        </Button>
      </header>

      <div className="mt-8">
        {reservationsQuery.isError ? (
          <ErrorState
            message="Nem sikerült betölteni a foglalásokat."
            onRetry={() => void reservationsQuery.refetch()}
          />
        ) : reservationsQuery.isPending ? (
          <div className="space-y-4" role="status" aria-label="Foglalások betöltése">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
        ) : all.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <h2 className="text-xl font-semibold">Még nincs foglalása</h2>
            <p className="mt-2 text-muted-foreground">
              Foglaljon asztalt néhány lépésben, és itt azonnal megjelenik.
            </p>
            <Button asChild className="mt-6">
              <Link to="/foglalas">Foglalás</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-10">
            <section aria-labelledby="upcoming-heading">
              <h2 id="upcoming-heading" className="mb-4 text-xl font-semibold">
                Közelgő foglalások
              </h2>
              {upcoming.length > 0 ? (
                renderList(upcoming, true)
              ) : (
                <p className="rounded-xl border border-dashed border-border p-6 text-muted-foreground">
                  Nincs közelgő foglalása.
                </p>
              )}
            </section>

            {past.length > 0 ? (
              <section aria-labelledby="past-heading">
                <h2 id="past-heading" className="mb-4 text-xl font-semibold">
                  Korábbi és lemondott foglalások
                </h2>
                {renderList(past, false)}
              </section>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
