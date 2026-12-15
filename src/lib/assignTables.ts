import type { RestaurantTable, SectionId } from "@/types";

/**
 * Seats lost for every extra table that is pushed together
 * (e.g. set to 1 if joining two tables costs one seat at the joint).
 */
export const MERGE_SEAT_PENALTY = 0;

export type AssignFailureReason =
  /** Every table in the section is taken for this time. */
  | "SECTION_FULL"
  /** Even with every table free, the section cannot seat this many people together. */
  | "PARTY_TOO_LARGE"
  /** There are free tables, but no single one or adjacent group is big enough. */
  | "NO_FIT";

export interface AssignSuccess {
  success: true;
  tableIds: string[];
  /** Seats of the assigned table(s) after the merge penalty. */
  capacity: number;
  wastedSeats: number;
  merged: boolean;
}

export interface AssignFailure {
  success: false;
  reason: AssignFailureReason;
}

export type AssignResult = AssignSuccess | AssignFailure;

export interface AssignTablesInput {
  /** All tables of the restaurant (or just the section's). */
  tables: RestaurantTable[];
  sectionId: SectionId;
  partySize: number;
  /** Tables already booked for the requested date/time. */
  occupiedTableIds: readonly string[];
  /** Returns a number in [0, 1). Inject a fixed one in tests. */
  random?: () => number;
}

interface Candidate {
  tableIds: string[];
  capacity: number;
}

export function mergedCapacity(tables: readonly RestaurantTable[]): number {
  const seats = tables.reduce((sum, table) => sum + table.capacity, 0);
  return seats - MERGE_SEAT_PENALTY * Math.max(0, tables.length - 1);
}

/** True when the tables form one connected group through `mergeableWith`. */
function isConnected(group: readonly RestaurantTable[]): boolean {
  const first = group[0];
  if (!first) return false;
  const ids = new Set(group.map((table) => table.id));
  const byId = new Map(group.map((table) => [table.id, table]));
  const seen = new Set<string>([first.id]);
  const queue: RestaurantTable[] = [first];
  while (queue.length > 0) {
    const current = queue.pop();
    if (!current) break;
    for (const neighbourId of current.mergeableWith) {
      if (!ids.has(neighbourId) || seen.has(neighbourId)) continue;
      const neighbour = byId.get(neighbourId);
      if (!neighbour) continue;
      seen.add(neighbourId);
      queue.push(neighbour);
    }
  }
  return seen.size === group.length;
}

/** Every subset of `items` with exactly `size` elements. */
function combinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (size > items.length) return [];
  const result: T[][] = [];
  items.forEach((item, index) => {
    for (const rest of combinations(items.slice(index + 1), size - 1)) {
      result.push([item, ...rest]);
    }
  });
  return result;
}

function pickRandom<T>(items: readonly T[], random: () => number): T | undefined {
  if (items.length === 0) return undefined;
  const index = Math.min(items.length - 1, Math.floor(random() * items.length));
  return items[index];
}

/**
 * Candidates that seat the party using exactly `tableCount` tables,
 * narrowed to the ones wasting the fewest seats.
 */
function bestCandidates(
  free: readonly RestaurantTable[],
  tableCount: number,
  partySize: number,
): Candidate[] {
  const fitting: Candidate[] = combinations(free, tableCount)
    .filter((group) => tableCount === 1 || isConnected(group))
    .map((group) => ({ tableIds: group.map((t) => t.id), capacity: mergedCapacity(group) }))
    .filter((candidate) => candidate.capacity >= partySize);

  if (fitting.length === 0) return [];
  const smallest = Math.min(...fitting.map((candidate) => candidate.capacity));
  return fitting.filter((candidate) => candidate.capacity === smallest);
}

function search(
  free: readonly RestaurantTable[],
  partySize: number,
  random: () => number,
): Candidate | undefined {
  // Fewest tables first: 1 = a single table, 2+ = adjacent tables pushed together.
  for (let tableCount = 1; tableCount <= free.length; tableCount += 1) {
    const chosen = pickRandom(bestCandidates(free, tableCount, partySize), random);
    if (chosen) return chosen;
  }
  return undefined;
}

/**
 * Picks the table(s) for a party in one section.
 *
 * 1. Only free tables of the section are considered.
 * 2. A single table wins if one fits: the smallest that fits, random among ties.
 * 3. Otherwise adjacent free tables are merged: fewest tables first,
 *    then fewest wasted seats, random among ties.
 * 4. If nothing fits, the reason says whether another time could help
 *    (SECTION_FULL / NO_FIT) or only another section can (PARTY_TOO_LARGE).
 */
export function assignTables(input: AssignTablesInput): AssignResult {
  const { tables, sectionId, partySize, occupiedTableIds } = input;
  const random = input.random ?? Math.random;

  const sectionTables = tables.filter((table) => table.sectionId === sectionId);
  const occupied = new Set(occupiedTableIds);
  const free = sectionTables.filter((table) => !occupied.has(table.id));

  const chosen = partySize >= 1 ? search(free, partySize, random) : undefined;
  if (chosen) {
    return {
      success: true,
      tableIds: chosen.tableIds,
      capacity: chosen.capacity,
      wastedSeats: chosen.capacity - partySize,
      merged: chosen.tableIds.length > 1,
    };
  }

  if (free.length === 0 && sectionTables.length > 0) {
    return { success: false, reason: "SECTION_FULL" };
  }
  const fitsWhenEmpty = search(sectionTables, partySize, () => 0) !== undefined;
  return { success: false, reason: fitsWhenEmpty ? "NO_FIT" : "PARTY_TOO_LARGE" };
}

/** Largest party the section can seat together when it is completely empty. */
export function maxPartySizeForSection(tables: RestaurantTable[], sectionId: SectionId): number {
  const sectionTables = tables.filter((table) => table.sectionId === sectionId);
  let best = 0;
  for (let size = 1; size <= sectionTables.length; size += 1) {
    for (const group of combinations(sectionTables, size)) {
      if (size > 1 && !isConnected(group)) continue;
      best = Math.max(best, mergedCapacity(group));
    }
  }
  return best;
}
