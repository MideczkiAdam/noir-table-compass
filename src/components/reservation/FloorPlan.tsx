import type { KeyboardEvent } from "react";

import { cn } from "@/lib/utils";
import type { Fixture, RestaurantLayout, RestaurantTable, Section, SectionId } from "@/types";

export interface FloorPlanSectionState {
  freeSeats: number;
  disabled: boolean;
  reason: string | null;
}

interface FloorPlanProps {
  layout: RestaurantLayout;
  /** Tables already booked for the chosen time: drawn greyed out. */
  occupiedTableIds?: readonly string[] | undefined;
  /** The guest's own table(s): drawn in the accent colour. */
  highlightedTableIds?: readonly string[] | undefined;
  /** When given, sections show their free seats and can be disabled. */
  sectionStates?: Partial<Record<SectionId, FloorPlanSectionState>> | undefined;
  selectedSectionId?: SectionId | null | undefined;
  /** Makes the sections clickable. */
  onSelectSection?: ((sectionId: SectionId) => void) | undefined;
  /** Hide labels of entrance, WC and seat counts on very small renderings. */
  compact?: boolean | undefined;
  className?: string | undefined;
  title?: string | undefined;
}

const CHAIR_RADIUS = 8;
const CHAIR_GAP = 11;

type TableState = "free" | "occupied" | "highlighted";

function TableShape({ table, state }: { table: RestaurantTable; state: TableState }) {
  const perSide = Math.max(1, Math.round(table.capacity / 2));
  const chairs: Array<{ cx: number; cy: number }> = [];
  for (let i = 0; i < perSide; i += 1) {
    const cx = -table.width / 2 + (table.width * (i + 0.5)) / perSide;
    chairs.push({ cx, cy: -(table.height / 2 + CHAIR_GAP) });
    chairs.push({ cx, cy: table.height / 2 + CHAIR_GAP });
  }

  return (
    <g
      transform={`translate(${table.x} ${table.y}) rotate(${table.rotation})`}
      data-table-id={table.id}
      data-state={state}
      className={cn(
        "transition-colors",
        state === "free" && "fill-plan-paper stroke-plan-ink",
        state === "occupied" && "fill-muted stroke-plan-ink/30",
        state === "highlighted" && "fill-paprika stroke-paprika",
      )}
      strokeWidth={2}
    >
      {chairs.map((chair, index) => (
        <circle
          key={index}
          cx={chair.cx}
          cy={chair.cy}
          r={CHAIR_RADIUS}
          className={state === "highlighted" ? "fill-paprika-soft" : undefined}
        />
      ))}
      <rect
        x={-table.width / 2}
        y={-table.height / 2}
        width={table.width}
        height={table.height}
        rx={5}
      />
    </g>
  );
}

function FixtureShape({ fixture, compact }: { fixture: Fixture; compact: boolean }) {
  const { x, y, width, height } = fixture.bounds;
  if (fixture.kind === "counter") {
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          className="fill-secondary stroke-plan-ink"
          strokeWidth={2}
        />
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-plan-ink font-sans text-[17px] font-semibold tracking-widest"
        >
          {fixture.label}
        </text>
      </g>
    );
  }

  const isEntrance = fixture.kind === "entrance";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        className="fill-plan-paper stroke-plan-ink"
        strokeWidth={2}
      />
      {!compact && (
        <text
          x={isEntrance ? x + width / 2 : x - 12}
          y={isEntrance ? y - 12 : y + height / 2}
          textAnchor={isEntrance ? "middle" : "end"}
          dominantBaseline={isEntrance ? "auto" : "middle"}
          className="fill-muted-foreground font-sans text-[16px] font-medium"
        >
          {isEntrance ? `${fixture.label} ↓` : `${fixture.label} →`}
        </text>
      )}
    </g>
  );
}

/**
 * The room drawn to scale from src/data/layout.ts. Purely presentational:
 * it never decides which table a guest gets.
 */
export function FloorPlan({
  layout,
  occupiedTableIds,
  highlightedTableIds,
  sectionStates,
  selectedSectionId,
  onSelectSection,
  compact = false,
  className,
  title = "Az étterem alaprajza",
}: FloorPlanProps) {
  const occupied = new Set(occupiedTableIds ?? []);
  const highlighted = new Set(highlightedTableIds ?? []);
  const interactive = onSelectSection !== undefined;
  const { width, height } = layout.room;
  const padX = compact ? 14 : 74;
  const padTop = compact ? 14 : 44;

  const tableState = (table: RestaurantTable): TableState =>
    highlighted.has(table.id) ? "highlighted" : occupied.has(table.id) ? "occupied" : "free";

  const renderSection = (section: Section) => {
    const state = sectionStates?.[section.id];
    const disabled = state?.disabled ?? false;
    const selected = selectedSectionId === section.id;
    const clickable = interactive && !disabled;
    const { x, y, width: w, height: h } = section.bounds;

    const select = () => {
      if (clickable) onSelectSection?.(section.id);
    };
    const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    };

    const seatsText = state ? `${state.freeSeats} szabad hely` : null;
    const label = [`${section.label} szekció`, seatsText, disabled ? state?.reason : null]
      .filter(Boolean)
      .join(", ");

    return (
      <g
        key={section.id}
        data-section-id={section.id}
        {...(interactive
          ? {
              role: "button",
              tabIndex: disabled ? -1 : 0,
              "aria-label": label,
              "aria-disabled": disabled,
              "aria-pressed": selected,
              onClick: select,
              onKeyDown,
            }
          : {})}
        className={cn(
          "group outline-hidden",
          clickable && "cursor-pointer",
          interactive && disabled && "cursor-not-allowed",
        )}
      >
        {disabled && state?.reason ? <title>{state.reason}</title> : null}
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          strokeWidth={selected ? 3 : 2}
          strokeDasharray={selected ? undefined : "5 6"}
          className={cn(
            "transition-colors",
            selected ? "fill-primary/12 stroke-primary" : "fill-transparent stroke-plan-ink/55",
            clickable &&
              !selected &&
              "group-hover:fill-primary/8 group-focus-visible:fill-primary/8 group-focus-visible:stroke-primary",
            disabled && "fill-[url(#plan-hatch)]",
          )}
        />
        <g className={cn("pointer-events-none", disabled && "opacity-45")}>
          {layout.tables
            .filter((table) => table.sectionId === section.id)
            .map((table) => (
              <TableShape key={table.id} table={table} state={tableState(table)} />
            ))}
          <text
            x={section.labelPosition.x}
            y={section.labelPosition.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-primary font-display text-[46px] font-semibold"
          >
            {section.label}
          </text>
          {seatsText && !compact ? (
            <text
              x={section.labelPosition.x}
              y={section.labelPosition.y + 30}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-plan-ink font-sans text-[14px] font-semibold"
            >
              {seatsText}
            </text>
          ) : null}
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox={`${-padX} ${-padTop} ${width + padX + 14} ${height + padTop + 14}`}
      role={interactive ? "group" : "img"}
      aria-label={title}
      className={cn("h-auto w-full select-none", className)}
    >
      <defs>
        <pattern id="plan-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" className="fill-muted/70" />
          <line x1="0" y1="0" x2="0" y2="10" className="stroke-plan-ink/15" strokeWidth={3} />
        </pattern>
      </defs>

      <rect x={0} y={0} width={width} height={height} className="fill-plan-paper" />
      {layout.sections.map(renderSection)}
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        className="pointer-events-none fill-none stroke-plan-ink"
        strokeWidth={3}
      />
      <g className="pointer-events-none">
        {layout.fixtures.map((fixture) => (
          <FixtureShape key={fixture.id} fixture={fixture} compact={compact} />
        ))}
      </g>
    </svg>
  );
}
