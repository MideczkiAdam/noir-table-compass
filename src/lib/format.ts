import { format } from "date-fns";
import { hu } from "date-fns/locale";

import { fromDateKey, getSlotEnd } from "@/lib/timeSlots";

/** "2026. december 18., péntek" */
export function formatDateLong(dateKey: string): string {
  return format(fromDateKey(dateKey), "yyyy. MMMM d., EEEE", { locale: hu });
}

/** "18:30–20:30" */
export function formatTimeRange(time: string): string {
  return `${time}–${getSlotEnd(time)}`;
}

/** "III-2 + III-3" */
export function formatTables(tableIds: readonly string[]): string {
  return tableIds.join(" + ");
}
