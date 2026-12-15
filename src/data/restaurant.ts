/** Restaurant-wide settings. Change the name, hours and booking rules here only. */
export const RESTAURANT = {
  name: "NOIR",
  shortName: "NOIR",
  tagline: "Étterem és vendégház",
} as const;

export const BOOKING = {
  /** First and last bookable arrival time, HH:mm. */
  firstSlot: "11:30",
  lastSlot: "20:00",
  /** Minutes between two offered arrival times. */
  slotStepMinutes: 30,
  /** How long a table stays reserved after the arrival time. */
  slotDurationMinutes: 120,
  minPartySize: 1,
  maxPartySize: 12,
  /** How many days ahead a guest may book. */
  maxDaysAhead: 60,
} as const;
