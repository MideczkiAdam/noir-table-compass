import { BOOKING, RESTAURANT } from "@/data/restaurant";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-display text-base tracking-[0.3em] text-primary">{RESTAURANT.name}</p>
        <p>
          Asztalfoglalás minden nap {BOOKING.firstSlot}–{BOOKING.lastSlot} közötti érkezésre.
        </p>
      </div>
    </footer>
  );
}
