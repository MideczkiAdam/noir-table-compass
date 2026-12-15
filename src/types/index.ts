/** Shared domain types. These mirror the DTOs the future REST API should return. */

export type SectionId = "I" | "II" | "III" | "IV" | "V";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Section {
  id: SectionId;
  /** Roman numeral shown to guests, e.g. "III." */
  label: string;
  description: string;
  /** Outline of the section on the floor plan (floor plan units). */
  bounds: Rect;
  /** Where the big Roman numeral is drawn. */
  labelPosition: { x: number; y: number };
}

export interface RestaurantTable {
  id: string;
  sectionId: SectionId;
  capacity: number;
  /** Centre of the table on the floor plan. */
  x: number;
  y: number;
  /** Size before rotation; chairs sit along the two `width` sides. */
  width: number;
  height: number;
  /** Degrees, clockwise. */
  rotation: number;
  /** Ids of physically adjacent tables in the same section that can be pushed together. */
  mergeableWith: string[];
}

export interface Fixture {
  id: string;
  label: string;
  kind: "counter" | "entrance" | "restroom";
  bounds: Rect;
}

export interface RestaurantLayout {
  room: { width: number; height: number };
  sections: Section[];
  tables: RestaurantTable[];
  fixtures: Fixture[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export type ReservationStatus = "active" | "cancelled";

export interface Reservation {
  id: string;
  userId: string;
  /** ISO calendar date, yyyy-MM-dd */
  date: string;
  /** Arrival time, HH:mm */
  time: string;
  partySize: number;
  sectionId: SectionId;
  tableIds: string[];
  status: ReservationStatus;
  createdAt: string;
}

export interface CreateReservationInput {
  date: string;
  time: string;
  partySize: number;
  sectionId: SectionId;
  tableIds: string[];
}

export interface Availability {
  date: string;
  time: string;
  /** Tables already taken for a slot overlapping the requested one. */
  occupiedTableIds: string[];
}
