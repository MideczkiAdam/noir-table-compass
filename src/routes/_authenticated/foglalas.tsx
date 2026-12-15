import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Pencil, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ErrorState } from "@/components/reservation/ErrorState";
import { FloorPlan, type FloorPlanSectionState } from "@/components/reservation/FloorPlan";
import { FloorPlanLegend } from "@/components/reservation/FloorPlanLegend";
import {
  ReservationDetailsForm,
  type ReservationDetails,
} from "@/components/reservation/ReservationDetailsForm";
import { ReservationSummary } from "@/components/reservation/ReservationSummary";
import { SectionPicker } from "@/components/reservation/SectionPicker";
import { Stepper } from "@/components/reservation/Stepper";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAvailability, useCreateReservation, useLayout } from "@/hooks/useReservations";
import { assignTables } from "@/lib/assignTables";
import { getSectionAvailability } from "@/lib/sectionAvailability";
import { ServiceError, getErrorMessage } from "@/services/errors";
import type { SectionId } from "@/types";

export const Route = createFileRoute("/_authenticated/foglalas")({
  head: () => ({
    meta: [
      { title: "Asztalfoglalás – NOIR" },
      { name: "description", content: "Válasszon időpontot és szekciót, az asztalt mi osztjuk ki." },
      { property: "og:title", content: "Asztalfoglalás – NOIR" },
      {
        property: "og:description",
        content: "Válasszon időpontot és szekciót, az asztalt mi osztjuk ki.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReservationPage,
});

const STEPS = ["Időpont és létszám", "Szekció", "Megerősítés"] as const;

interface Assignment {
  sectionId: SectionId;
  tableIds: string[];
}

function ReservationPage() {
  const navigate = useNavigate();
  const [details, setDetails] = useState<ReservationDetails | null>(null);
  const [editingDetails, setEditingDetails] = useState(true);
  const [assignment, setAssignment] = useState<Assignment | null>(null);

  const layoutQuery = useLayout();
  const availabilityQuery = useAvailability(details?.date ?? null, details?.time ?? null);
  const createReservation = useCreateReservation();

  const layout = layoutQuery.data;
  const occupiedTableIds = availabilityQuery.data?.occupiedTableIds;

  const sectionAvailability = useMemo(
    () =>
      layout && occupiedTableIds && details
        ? getSectionAvailability(layout, occupiedTableIds, details.partySize)
        : null,
    [layout, occupiedTableIds, details],
  );

  const sectionStates = useMemo(() => {
    if (!sectionAvailability) return undefined;
    const states: Partial<Record<SectionId, FloorPlanSectionState>> = {};
    for (const entry of sectionAvailability) {
      states[entry.sectionId] = {
        freeSeats: entry.freeSeats,
        disabled: !entry.canFit,
        reason: entry.reason,
      };
    }
    return states;
  }, [sectionAvailability]);

  const step = editingDetails || !details ? 1 : assignment ? 3 : 2;
  const nothingFits = sectionAvailability?.every((entry) => !entry.canFit) ?? false;

  const handleDetails = (next: ReservationDetails) => {
    setDetails(next);
    setAssignment(null);
    setEditingDetails(false);
  };

  const handleSelectSection = (sectionId: SectionId) => {
    if (!layout || !occupiedTableIds || !details) return;
    // The guest picks the section only; the table is drawn by the algorithm.
    const result = assignTables({
      tables: layout.tables,
      sectionId,
      partySize: details.partySize,
      occupiedTableIds,
    });
    if (!result.success) {
      toast.error("Ebben a szekcióban már nincs megfelelő asztal. Válasszon másik szekciót vagy időpontot.");
      void availabilityQuery.refetch();
      return;
    }
    setAssignment({ sectionId, tableIds: result.tableIds });
  };

  const handleConfirm = () => {
    if (!details || !assignment) return;
    createReservation.mutate(
      { ...details, sectionId: assignment.sectionId, tableIds: assignment.tableIds },
      {
        onSuccess: async () => {
          toast.success("Foglalását rögzítettük. Várjuk szeretettel!");
          await navigate({ to: "/foglalasaim" });
        },
        onError: (error) => {
          toast.error(getErrorMessage(error));
          if (error instanceof ServiceError && error.code === "TABLE_TAKEN") {
            setAssignment(null);
          }
        },
      },
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Asztalfoglalás</h1>
        <p className="mt-2 text-muted-foreground">
          Adja meg, mikor és hányan érkeznek, majd válasszon szekciót. Az asztalt a rendszer osztja
          ki, hogy mindenkinek jusson hely.
        </p>
      </header>

      <div className="mt-8">
        <Stepper steps={STEPS} current={step} />
      </div>

      <div className="mt-8 space-y-6">
        {step === 1 ? (
          <section
            aria-labelledby="step-details"
            className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-8"
          >
            <h2 id="step-details" className="text-xl font-semibold">
              Mikor és hányan érkeznek?
            </h2>
            <div className="mt-6">
              <ReservationDetailsForm initial={details} onSubmit={handleDetails} />
            </div>
          </section>
        ) : null}

        {step !== 1 && details ? (
          <section
            aria-label="A foglalás adatai"
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <ReservationSummary
              date={details.date}
              time={details.time}
              partySize={details.partySize}
              sectionId={assignment?.sectionId}
              tableIds={assignment?.tableIds}
            />
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              disabled={createReservation.isPending}
              onClick={() => {
                setAssignment(null);
                setEditingDetails(true);
              }}
            >
              <Pencil aria-hidden />
              Módosítás
            </Button>
          </section>
        ) : null}

        {step === 2 && details ? (
          <section aria-labelledby="step-section" className="space-y-5">
            <div>
              <h2 id="step-section" className="text-xl font-semibold">
                Válasszon szekciót
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Koppintson az alaprajzon egy szekcióra, vagy válasszon a listából. A számok a
                kiválasztott időpontban még szabad helyeket mutatják.
              </p>
            </div>

            {layoutQuery.isError || availabilityQuery.isError ? (
              <ErrorState
                message="Nem sikerült betölteni a szabad helyeket."
                onRetry={() => {
                  void layoutQuery.refetch();
                  void availabilityQuery.refetch();
                }}
              />
            ) : !layout || !sectionAvailability ? (
              <div
                className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
                role="status"
                aria-label="Szabad helyek betöltése"
              >
                <Skeleton className="aspect-[7/6] w-full rounded-2xl" />
                <div className="space-y-3">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Skeleton key={index} className="h-[5.5rem] w-full rounded-xl" />
                  ))}
                </div>
              </div>
            ) : (
              <>
                {nothingFits ? (
                  <div
                    role="status"
                    className="rounded-xl border border-paprika/50 bg-paprika/10 p-5"
                  >
                    <p className="font-medium">
                      Erre az időpontra sajnos egyik szekcióban sem tudunk {details.partySize} főt
                      együtt leültetni.
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Próbáljon másik időpontot vagy napot.
                    </p>
                    <Button className="mt-4" size="sm" onClick={() => setEditingDetails(true)}>
                      Másik időpont választása
                    </Button>
                  </div>
                ) : null}
                <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <div className="rounded-2xl border border-border bg-card p-3 sm:p-5">
                    <FloorPlan
                      layout={layout}
                      occupiedTableIds={occupiedTableIds}
                      sectionStates={sectionStates}
                      onSelectSection={handleSelectSection}
                      title="Az étterem alaprajza – válasszon szekciót"
                    />
                    <div className="mt-4 px-1">
                      <FloorPlanLegend />
                    </div>
                  </div>
                  <SectionPicker
                    sections={layout.sections}
                    availability={sectionAvailability}
                    onSelect={handleSelectSection}
                  />
                </div>
              </>
            )}
          </section>
        ) : null}

        {step === 3 && details && assignment && layout ? (
          <section aria-labelledby="step-confirm" className="space-y-5">
            <div>
              <h2 id="step-confirm" className="text-xl font-semibold">
                Ellenőrizze és véglegesítse a foglalást
              </h2>
              <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
                <Shuffle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {assignment.sectionId === "I" || assignment.sectionId === "V" ? "Az" : "A"}{" "}
                {assignment.sectionId}. szekcióban a rendszer a pirossal jelölt asztalt osztotta
                ki Önöknek.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-3 sm:p-5">
              <FloorPlan
                layout={layout}
                occupiedTableIds={occupiedTableIds}
                highlightedTableIds={assignment.tableIds}
                selectedSectionId={assignment.sectionId}
                className="mx-auto max-w-3xl"
                title={`Az Ön asztala: ${assignment.tableIds.join(", ")}`}
              />
              <div className="mt-4 px-1">
                <FloorPlanLegend showOwn />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Button
                variant="outline"
                size="lg"
                disabled={createReservation.isPending}
                onClick={() => setAssignment(null)}
              >
                <ArrowLeft aria-hidden />
                Másik szekció
              </Button>
              <Button size="lg" disabled={createReservation.isPending} onClick={handleConfirm}>
                {createReservation.isPending ? <Loader2 className="animate-spin" aria-hidden /> : null}
                {createReservation.isPending ? "Mentés…" : "Foglalás véglegesítése"}
              </Button>
            </div>
          </section>
        ) : null}
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        Korábbi foglalásait a{" "}
        <Link to="/foglalasaim" className="font-medium text-primary underline-offset-4 hover:underline">
          Foglalásaim
        </Link>{" "}
        oldalon találja.
      </p>
    </div>
  );
}
