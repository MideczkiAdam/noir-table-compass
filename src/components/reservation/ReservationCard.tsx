import { Loader2 } from "lucide-react";

import { FloorPlan } from "@/components/reservation/FloorPlan";
import { ReservationSummary } from "@/components/reservation/ReservationSummary";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Reservation, RestaurantLayout } from "@/types";

interface ReservationCardProps {
  reservation: Reservation;
  layout: RestaurantLayout | undefined;
  upcoming: boolean;
  cancelling: boolean;
  onCancel: (id: string) => void;
}

export function ReservationCard({
  reservation,
  layout,
  upcoming,
  cancelling,
  onCancel,
}: ReservationCardProps) {
  const cancelled = reservation.status === "cancelled";

  return (
    <article
      data-testid="reservation-card"
      className={cn(
        "grid gap-5 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[minmax(0,1fr)_11rem] sm:p-6",
        !upcoming && "opacity-80",
      )}
    >
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {cancelled ? (
            <Badge variant="outline" className="border-destructive/50 text-destructive">
              Lemondva
            </Badge>
          ) : upcoming ? (
            <Badge>Közelgő</Badge>
          ) : (
            <Badge variant="secondary">Lezajlott</Badge>
          )}
        </div>

        <ReservationSummary
          date={reservation.date}
          time={reservation.time}
          partySize={reservation.partySize}
          sectionId={reservation.sectionId}
          tableIds={reservation.tableIds}
        />

        {upcoming && !cancelled ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={cancelling}>
                {cancelling ? <Loader2 className="animate-spin" aria-hidden /> : null}
                Lemondás
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Biztosan lemondja a foglalást?</AlertDialogTitle>
                <AlertDialogDescription>
                  {formatDateLong(reservation.date)}, {reservation.time} · {reservation.partySize} fő.
                  A lemondás után az asztalt más vendég is lefoglalhatja.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Mégsem</AlertDialogCancel>
                <AlertDialogAction onClick={() => onCancel(reservation.id)}>
                  Igen, lemondom
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </div>

      {layout ? (
        <div className="hidden self-center sm:block">
          <FloorPlan
            layout={layout}
            compact
            highlightedTableIds={cancelled ? undefined : reservation.tableIds}
            selectedSectionId={reservation.sectionId}
            title={`${reservation.sectionId}. szekció, asztal: ${reservation.tableIds.join(", ")}`}
          />
        </div>
      ) : null}
    </article>
  );
}
