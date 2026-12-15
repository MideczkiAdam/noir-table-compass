import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, LayoutGrid, Shuffle } from "lucide-react";

import { FloorPlan } from "@/components/reservation/FloorPlan";
import { Button } from "@/components/ui/button";
import { LAYOUT } from "@/data/layout";
import { BOOKING, RESTAURANT } from "@/data/restaurant";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NOIR – Asztalfoglalás online" },
      {
        name: "description",
        content:
          "Foglaljon asztalt a NOIR étteremben: válasszon időpontot és szekciót, az asztalt mi osztjuk ki.",
      },
      { property: "og:title", content: "NOIR – Asztalfoglalás online" },
      {
        property: "og:description",
        content:
          "Foglaljon asztalt a NOIR étteremben: válasszon időpontot és szekciót, az asztalt mi osztjuk ki.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const TOTAL_SEATS = LAYOUT.tables.reduce((sum, table) => sum + table.capacity, 0);

const STEPS = [
  {
    icon: CalendarClock,
    title: "Időpont és létszám",
    text: `Válasszon napot, érkezési időt és adja meg, hányan jönnek (${BOOKING.minPartySize}–${BOOKING.maxPartySize} fő).`,
  },
  {
    icon: LayoutGrid,
    title: "Szekció az alaprajzon",
    text: "Az öt szekció közül ott választ, ahol szívesen ülne. Látja, hol mennyi hely szabad még.",
  },
  {
    icon: Shuffle,
    title: "Az asztalt mi adjuk",
    text: "A rendszer a társasághoz illő asztalt oszt ki, nagyobb csoportnál szomszédos asztalokat tol össze.",
  },
] as const;

const FACTS = [
  { value: String(LAYOUT.sections.length), label: "szekció" },
  { value: String(LAYOUT.tables.length), label: "asztal" },
  { value: String(TOTAL_SEATS), label: "férőhely" },
] as const;

function Index() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-[0.25em] text-primary uppercase">
            {RESTAURANT.tagline}
          </p>
          <h1 className="mt-4 text-4xl leading-[1.08] font-semibold text-balance sm:text-6xl">
            Foglaljon asztalt a <span className="tracking-[0.12em] text-primary">NOIR</span>-ban
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Néhány lépés az egész: időpont, létszám, szekció. A legjobb szabad asztalt mi választjuk
            ki Önöknek.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-8 text-base">
              <Link to="/foglalas">
                Foglalás
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-8 text-base">
              <Link to="/foglalasaim">Foglalásaim</Link>
            </Button>
          </div>
          <dl className="mt-10 grid max-w-sm grid-cols-3 gap-4 border-t border-border pt-6">
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dd className="font-display text-3xl font-semibold text-primary">{fact.value}</dd>
                <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <figure className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6">
          <FloorPlan layout={LAYOUT} />
          <figcaption className="mt-3 text-center text-sm text-muted-foreground">
            Az étterem alaprajza: öt szekció, a bejárat fent, a pult a II. szekcióban.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="how-heading" className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 id="how-heading" className="text-3xl font-semibold sm:text-4xl">
            Így működik a foglalás
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-primary/40 pt-5">
                <span className="flex items-center gap-3 text-primary">
                  <step.icon className="size-5" aria-hidden />
                  <span className="font-display text-lg">{String(index + 1).padStart(2, "0")}</span>
                </span>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid grid-cols-1 items-center gap-4 rounded-2xl border border-border bg-background p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-8">
            <p className="min-w-0 text-lg">
              Érkezés minden nap {BOOKING.firstSlot} és {BOOKING.lastSlot} között, az asztalt{" "}
              {BOOKING.slotDurationMinutes / 60} órára tartjuk fenn.
            </p>
            <Button asChild size="lg">
              <Link to="/foglalas">Asztalt foglalok</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
