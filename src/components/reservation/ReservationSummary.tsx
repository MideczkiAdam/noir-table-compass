import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import type { ReactNode } from "react";

import { formatDateLong, formatTables, formatTimeRange } from "@/lib/format";
import type { SectionId } from "@/types";

interface ReservationSummaryProps {
  date: string;
  time: string;
  partySize: number;
  sectionId?: SectionId | undefined;
  tableIds?: readonly string[] | undefined;
}

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
      <span className="mt-0.5 text-primary" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  );
}

export function ReservationSummary({ date, time, partySize, sectionId, tableIds }: ReservationSummaryProps) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      <Row icon={<CalendarDays className="size-5" />} label="Dátum">
        {formatDateLong(date)}
      </Row>
      <Row icon={<Clock className="size-5" />} label="Időpont">
        {formatTimeRange(time)}
      </Row>
      <Row icon={<Users className="size-5" />} label="Létszám">
        {partySize} fő
      </Row>
      {sectionId && tableIds ? (
        <Row icon={<MapPin className="size-5" />} label="Szekció és asztal">
          {sectionId}. szekció · {formatTables(tableIds)}
          {tableIds.length > 1 ? (
            <span className="block text-sm font-normal text-muted-foreground">
              {tableIds.length} asztal összetolva
            </span>
          ) : null}
        </Row>
      ) : null}
    </dl>
  );
}
