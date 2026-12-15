import { Ban, Users } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { SectionAvailability } from "@/lib/sectionAvailability";
import { cn } from "@/lib/utils";
import type { Section, SectionId } from "@/types";

interface SectionPickerProps {
  sections: Section[];
  availability: SectionAvailability[];
  onSelect: (sectionId: SectionId) => void;
}

/** The five sections as cards: the keyboard- and touch-friendly twin of the floor plan. */
export function SectionPicker({ sections, availability, onSelect }: SectionPickerProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {sections.map((section) => {
        const info = availability.find((entry) => entry.sectionId === section.id);
        const disabled = !info?.canFit;
        const card = (
          <button
            type="button"
            // aria-disabled instead of disabled: the card stays focusable so its tooltip is reachable.
            aria-disabled={disabled}
            aria-describedby={disabled ? `section-reason-${section.id}` : undefined}
            onClick={() => {
              if (!disabled) onSelect(section.id);
            }}
            className={cn(
              "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border p-4 text-left transition-colors outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
              disabled
                ? "cursor-not-allowed border-border bg-muted/40"
                : "border-border bg-card hover:border-primary hover:bg-accent",
            )}
          >
            <span
              className={cn(
                "flex size-14 shrink-0 items-center justify-center rounded-lg font-display text-2xl font-semibold",
                disabled ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary",
              )}
              aria-hidden
            >
              {section.label}
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className={cn("font-semibold", disabled && "text-muted-foreground")}>
                  {section.label} szekció
                </span>
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-sm font-medium",
                    disabled ? "text-muted-foreground" : "text-primary",
                  )}
                >
                  <Users className="size-4" aria-hidden />
                  {info?.freeSeats ?? 0} / {info?.totalSeats ?? 0} szabad hely
                </span>
              </span>
              {disabled ? (
                <span
                  id={`section-reason-${section.id}`}
                  className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground"
                >
                  <Ban className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  {info?.reason ?? "Ez a szekció most nem választható."}
                </span>
              ) : (
                <span className="mt-1 block text-sm text-muted-foreground">{section.description}</span>
              )}
            </span>
          </button>
        );

        return (
          <li key={section.id}>
            {disabled ? (
              <Tooltip>
                <TooltipTrigger asChild>{card}</TooltipTrigger>
                <TooltipContent side="top" className="max-w-64">
                  {info?.reason ?? "Ez a szekció most nem választható."}
                </TooltipContent>
              </Tooltip>
            ) : (
              card
            )}
          </li>
        );
      })}
    </ul>
  );
}
