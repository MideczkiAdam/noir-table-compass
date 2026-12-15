import { z } from "zod";

import { BOOKING } from "@/data/restaurant";

const email = z
  .string()
  .trim()
  .min(1, "Az e-mail-cím megadása kötelező.")
  .max(255, "Az e-mail-cím legfeljebb 255 karakter lehet.")
  .email("Érvénytelen e-mail-cím.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "A jelszó megadása kötelező.").max(128, "A jelszó túl hosszú."),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "A név legalább 2 karakter legyen.")
      .max(100, "A név legfeljebb 100 karakter lehet."),
    email,
    phone: z
      .string()
      .trim()
      .min(1, "A telefonszám megadása kötelező.")
      .max(20, "A telefonszám túl hosszú.")
      .regex(/^\+?[0-9 ()/-]{7,20}$/, "Érvénytelen telefonszám. Példa: +36 30 123 4567"),
    password: z
      .string()
      .min(8, "A jelszó legalább 8 karakter legyen.")
      .max(128, "A jelszó legfeljebb 128 karakter lehet.")
      .regex(/[A-Za-zÀ-ž]/, "A jelszó tartalmazzon legalább egy betűt.")
      .regex(/[0-9]/, "A jelszó tartalmazzon legalább egy számot."),
    confirmPassword: z.string().min(1, "Kérjük, ismételje meg a jelszót."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "A két jelszó nem egyezik.",
  });
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const reservationDetailsSchema = z.object({
  date: z.date({ error: "Válasszon dátumot." }),
  time: z.string().min(1, "Válasszon időpontot."),
  partySize: z
    .number({ error: "Adja meg a vendégek számát." })
    .int("Egész számot adjon meg.")
    .min(BOOKING.minPartySize, `Legalább ${BOOKING.minPartySize} fő szükséges.`)
    .max(BOOKING.maxPartySize, `Online legfeljebb ${BOOKING.maxPartySize} főre lehet foglalni.`),
});
export type ReservationDetailsValues = z.infer<typeof reservationDetailsSchema>;
