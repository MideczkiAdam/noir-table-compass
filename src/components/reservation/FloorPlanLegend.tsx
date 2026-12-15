import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Szabad asztal", swatch: "border-plan-ink bg-plan-paper" },
  { label: "Foglalt asztal", swatch: "border-plan-ink/30 bg-muted" },
  { label: "Az Ön asztala", swatch: "border-paprika bg-paprika" },
] as const;

export function FloorPlanLegend({ showOwn = false }: { showOwn?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
      {ITEMS.filter((item) => showOwn || item.label !== "Az Ön asztala").map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span className={cn("size-3.5 shrink-0 rounded-sm border-2", item.swatch)} aria-hidden />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
