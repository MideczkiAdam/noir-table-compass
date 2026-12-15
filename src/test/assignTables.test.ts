import { describe, expect, it } from "vitest";

import { TABLES } from "@/data/layout";
import { assignTables, maxPartySizeForSection, MERGE_SEAT_PENALTY } from "@/lib/assignTables";
import { slotsOverlap } from "@/lib/timeSlots";
import type { SectionId } from "@/types";

const first = () => 0;
const last = () => 0.999;

function assign(
  sectionId: SectionId,
  partySize: number,
  occupiedTableIds: string[] = [],
  random: () => number = first,
) {
  return assignTables({ tables: TABLES, sectionId, partySize, occupiedTableIds, random });
}

function capacityOf(ids: string[]): number {
  return TABLES.filter((t) => ids.includes(t.id)).reduce((sum, t) => sum + t.capacity, 0);
}

describe("assignTables", () => {
  it("keeps the merge penalty at 0 by default", () => {
    expect(MERGE_SEAT_PENALTY).toBe(0);
  });

  it("seats a party of 2 at a 2-seat table, never at a bigger one", () => {
    for (const random of [first, last]) {
      const result = assign("I", 2, [], random);
      expect(result.success).toBe(true);
      if (!result.success) return;
      expect(result.tableIds).toHaveLength(1);
      expect(result.capacity).toBe(2);
      expect(result.wastedSeats).toBe(0);
      expect(["I-3", "I-4"]).toContain(result.tableIds[0]);
    }
  });

  it("chooses randomly among equally good tables", () => {
    const a = assign("I", 2, [], first);
    const b = assign("I", 2, [], last);
    expect(a.success && b.success && a.tableIds[0] !== b.tableIds[0]).toBe(true);
  });

  it("seats a party of 3 at the smallest table that fits (4 seats)", () => {
    const result = assign("IV", 3);
    expect(result).toMatchObject({ success: true, capacity: 4, wastedSeats: 1, merged: false });
  });

  it("seats a party of 5 at a single 6-seat table when one is free", () => {
    const result = assign("IV", 5);
    expect(result).toMatchObject({ success: true, tableIds: ["IV-2"], wastedSeats: 1 });
  });

  it("merges two adjacent tables for a party of 5 when no single table fits", () => {
    const result = assign("I", 5);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.merged).toBe(true);
    expect(result.tableIds).toHaveLength(2);
    expect(result.capacity).toBe(6);
    expect([
      ["I-1", "I-3"],
      ["I-2", "I-4"],
    ]).toContainEqual([...result.tableIds].sort());
  });

  it("merges with the least wasted seats for a party of 7", () => {
    // III: 6 + 2 = 8 (1 wasted) beats 6 + 6 = 12 (5 wasted)
    const result = assign("III", 7, [], last);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.tableIds).toHaveLength(2);
    expect(result.capacity).toBe(8);
    expect(result.tableIds).toContain("III-3");
  });

  it("prefers fewer tables over fewer wasted seats", () => {
    // IV, party of 10: two tables (6 + 4 = 10) must win over any three-table merge.
    const result = assign("IV", 10);
    expect(result).toMatchObject({ success: true, capacity: 10, wastedSeats: 0 });
    if (result.success) expect(result.tableIds).toHaveLength(2);
  });

  it("seats a party of 10 on the two big tables of section III", () => {
    const result = assign("III", 10);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect([...result.tableIds].sort()).toEqual(["III-3", "III-4"]);
    expect(result.capacity).toBe(12);
  });

  it("only merges tables that stand next to each other", () => {
    // I-1 and I-2 are both free 4-seaters but not adjacent: 8 people cannot sit in I.
    const result = assign("I", 8);
    expect(result).toEqual({ success: false, reason: "PARTY_TOO_LARGE" });
  });

  it("never uses an occupied table", () => {
    const result = assign("III", 6, ["III-3"]);
    expect(result).toMatchObject({ success: true, tableIds: ["III-4"] });
  });

  it("reports a full section", () => {
    const all = TABLES.filter((t) => t.sectionId === "II").map((t) => t.id);
    expect(assign("II", 2, all)).toEqual({ success: false, reason: "SECTION_FULL" });
  });

  it("reports no fit when free tables exist but cannot seat the party together", () => {
    // Only the two separate 2-seaters are left in III.
    expect(assign("III", 4, ["III-3", "III-4"])).toEqual({ success: false, reason: "NO_FIT" });
  });

  it("reports a party that is too large for the section even when it is empty", () => {
    expect(assign("II", 6)).toEqual({ success: false, reason: "PARTY_TOO_LARGE" });
  });

  it("always returns enough seats for parties of 1 to 12 wherever it succeeds", () => {
    for (const sectionId of ["I", "II", "III", "IV", "V"] as const) {
      for (let party = 1; party <= 12; party += 1) {
        const result = assign(sectionId, party, [], last);
        if (result.success) {
          expect(capacityOf(result.tableIds)).toBeGreaterThanOrEqual(party);
        } else {
          expect(party).toBeGreaterThan(maxPartySizeForSection(TABLES, sectionId));
        }
      }
    }
  });
});

describe("slotsOverlap (double booking, 2 hour stays)", () => {
  const at = (time: string, date = "2027-01-10") => ({ date, time });

  it("blocks the same table within 2 hours", () => {
    expect(slotsOverlap(at("18:00"), at("18:00"))).toBe(true);
    expect(slotsOverlap(at("18:00"), at("19:30"))).toBe(true);
    expect(slotsOverlap(at("18:00"), at("16:30"))).toBe(true);
  });

  it("frees the table exactly 2 hours later, and on other days", () => {
    expect(slotsOverlap(at("18:00"), at("20:00"))).toBe(false);
    expect(slotsOverlap(at("18:00"), at("16:00"))).toBe(false);
    expect(slotsOverlap(at("18:00"), at("18:00", "2027-01-11"))).toBe(false);
  });
});
