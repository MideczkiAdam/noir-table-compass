import type { Fixture, RestaurantLayout, RestaurantTable, Section, SectionId } from "@/types";

/**
 * The whole room in one place. Units are arbitrary "floor plan units";
 * the floor plan SVG scales them to whatever space it gets.
 *
 * The room is 700 x 600. Entrance on the top wall between V. and I.,
 * restrooms on the left wall next to V., counter (PULT) in the corner of II.
 */
export const ROOM = { width: 700, height: 600 } as const;

export const SECTIONS: Section[] = [
  {
    id: "I",
    label: "I.",
    description: "A bejárat mellett, világos sarok",
    bounds: { x: 340, y: 0, width: 360, height: 255 },
    labelPosition: { x: 540, y: 128 },
  },
  {
    id: "II",
    label: "II.",
    description: "A pult mellett, kétfős asztalok",
    bounds: { x: 477, y: 255, width: 223, height: 345 },
    labelPosition: { x: 545, y: 335 },
  },
  {
    id: "III",
    label: "III.",
    description: "Középső rész, nagy asztalokkal",
    bounds: { x: 225, y: 255, width: 252, height: 345 },
    labelPosition: { x: 351, y: 352 },
  },
  {
    id: "IV",
    label: "IV.",
    description: "Csendes belső sarok",
    bounds: { x: 0, y: 255, width: 225, height: 345 },
    labelPosition: { x: 166, y: 440 },
  },
  {
    id: "V",
    label: "V.",
    description: "A bejárattól balra, a mosdó közelében",
    bounds: { x: 0, y: 0, width: 340, height: 255 },
    labelPosition: { x: 72, y: 124 },
  },
];

type TableSeed = Omit<RestaurantTable, "mergeableWith">;

const TABLE_SEEDS: TableSeed[] = [
  // Section I: two 4-seat, one small 2-seat, one rotated 2-seat
  { id: "I-1", sectionId: "I", capacity: 4, x: 415, y: 62, width: 93, height: 45, rotation: 0 },
  { id: "I-2", sectionId: "I", capacity: 4, x: 641, y: 62, width: 93, height: 45, rotation: 0 },
  { id: "I-3", sectionId: "I", capacity: 2, x: 418, y: 193, width: 56, height: 44, rotation: 90 },
  { id: "I-4", sectionId: "I", capacity: 2, x: 652, y: 204, width: 60, height: 46, rotation: 40 },

  // Section II: three 2-seat (the counter is a fixture, not a table)
  { id: "II-1", sectionId: "II", capacity: 2, x: 645, y: 300, width: 56, height: 44, rotation: 90 },
  { id: "II-2", sectionId: "II", capacity: 2, x: 574, y: 438, width: 58, height: 44, rotation: 0 },
  { id: "II-3", sectionId: "II", capacity: 2, x: 574, y: 549, width: 58, height: 44, rotation: 0 },

  // Section III: two 2-seat, two 6-seat
  { id: "III-1", sectionId: "III", capacity: 2, x: 269, y: 314, width: 58, height: 45, rotation: 0 },
  { id: "III-2", sectionId: "III", capacity: 2, x: 437, y: 312, width: 58, height: 45, rotation: 0 },
  { id: "III-3", sectionId: "III", capacity: 6, x: 351, y: 440, width: 127, height: 45, rotation: 0 },
  { id: "III-4", sectionId: "III", capacity: 6, x: 351, y: 547, width: 127, height: 45, rotation: 0 },

  // Section IV: three 4-seat, one 2-seat, one 6-seat
  { id: "IV-1", sectionId: "IV", capacity: 4, x: 59, y: 332, width: 93, height: 44, rotation: 90 },
  { id: "IV-2", sectionId: "IV", capacity: 6, x: 169, y: 350, width: 127, height: 45, rotation: 90 },
  { id: "IV-3", sectionId: "IV", capacity: 2, x: 62, y: 433, width: 58, height: 45, rotation: 90 },
  { id: "IV-4", sectionId: "IV", capacity: 4, x: 59, y: 535, width: 93, height: 44, rotation: 90 },
  { id: "IV-5", sectionId: "IV", capacity: 4, x: 169, y: 536, width: 93, height: 45, rotation: 90 },

  // Section V: three 4-seat, one small 2-seat, two rotated 2-seat
  { id: "V-1", sectionId: "V", capacity: 2, x: 48, y: 47, width: 60, height: 46, rotation: 40 },
  { id: "V-2", sectionId: "V", capacity: 4, x: 171, y: 56, width: 93, height: 45, rotation: 0 },
  { id: "V-3", sectionId: "V", capacity: 2, x: 288, y: 56, width: 60, height: 45, rotation: 0 },
  { id: "V-4", sectionId: "V", capacity: 2, x: 53, y: 214, width: 60, height: 46, rotation: 65 },
  { id: "V-5", sectionId: "V", capacity: 4, x: 161, y: 202, width: 93, height: 45, rotation: 0 },
  { id: "V-6", sectionId: "V", capacity: 4, x: 284, y: 202, width: 93, height: 45, rotation: 0 },
];

/**
 * Pairs of tables that stand next to each other and can be pushed together.
 * Listed once per pair; `mergeableWith` is derived in both directions below.
 */
const MERGEABLE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["I-1", "I-3"],
  ["I-2", "I-4"],
  ["II-2", "II-3"],
  ["III-1", "III-3"],
  ["III-2", "III-3"],
  ["III-3", "III-4"],
  ["IV-1", "IV-2"],
  ["IV-1", "IV-3"],
  ["IV-3", "IV-4"],
  ["IV-4", "IV-5"],
  ["IV-2", "IV-5"],
  ["V-2", "V-3"],
  ["V-5", "V-6"],
];

export const TABLES: RestaurantTable[] = TABLE_SEEDS.map((seed) => ({
  ...seed,
  mergeableWith: MERGEABLE_PAIRS.flatMap(([a, b]) =>
    a === seed.id ? [b] : b === seed.id ? [a] : [],
  ),
}));

export const FIXTURES: Fixture[] = [
  {
    id: "counter",
    label: "PULT",
    kind: "counter",
    bounds: { x: 603, y: 390, width: 97, height: 210 },
  },
  {
    id: "entrance",
    label: "Bejárat",
    kind: "entrance",
    bounds: { x: 483, y: -7, width: 77, height: 14 },
  },
  {
    id: "restroom",
    label: "WC",
    kind: "restroom",
    bounds: { x: -7, y: 105, width: 14, height: 76 },
  },
];

export const LAYOUT: RestaurantLayout = {
  room: { ...ROOM },
  sections: SECTIONS,
  tables: TABLES,
  fixtures: FIXTURES,
};

export const SECTION_IDS: SectionId[] = SECTIONS.map((section) => section.id);

export function getSection(id: SectionId): Section | undefined {
  return SECTIONS.find((section) => section.id === id);
}
