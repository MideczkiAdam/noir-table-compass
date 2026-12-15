import { assignTables, maxPartySizeForSection } from "@/lib/assignTables";
import type { RestaurantLayout, SectionId } from "@/types";

export interface SectionAvailability {
  sectionId: SectionId;
  totalSeats: number;
  freeSeats: number;
  canFit: boolean;
  /** Hungarian explanation shown when the section cannot take the party. */
  reason: string | null;
}

/** What each section can offer for one date/time and party size. */
export function getSectionAvailability(
  layout: RestaurantLayout,
  occupiedTableIds: readonly string[],
  partySize: number,
): SectionAvailability[] {
  const occupied = new Set(occupiedTableIds);
  return layout.sections.map((section) => {
    const tables = layout.tables.filter((table) => table.sectionId === section.id);
    const totalSeats = tables.reduce((sum, table) => sum + table.capacity, 0);
    const freeSeats = tables
      .filter((table) => !occupied.has(table.id))
      .reduce((sum, table) => sum + table.capacity, 0);

    const result = assignTables({
      tables: layout.tables,
      sectionId: section.id,
      partySize,
      occupiedTableIds,
      random: () => 0,
    });

    let reason: string | null = null;
    if (!result.success) {
      if (result.reason === "SECTION_FULL") {
        reason = "Erre az időpontra ebben a szekcióban minden asztal foglalt.";
      } else if (result.reason === "PARTY_TOO_LARGE") {
        const max = maxPartySizeForSection(layout.tables, section.id);
        reason = `Ebben a szekcióban legfeljebb ${max} fő tud együtt ülni.`;
      } else {
        reason = `Erre az időpontra nincs ${partySize} főnek elegendő, egymás melletti szabad asztal.`;
      }
    }

    return { sectionId: section.id, totalSeats, freeSeats, canFit: result.success, reason };
  });
}
