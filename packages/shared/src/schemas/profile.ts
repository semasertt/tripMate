import { z } from "zod";
import { GENDERS, TRAVEL_STYLES } from "../enums";
import { optionalText } from "./fields";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(60),
  homeCity: z.string().trim().min(2, "Required").max(80),
  country: z.string().trim().min(2, "Required").max(80),
  university: optionalText(120),
  bio: optionalText(300),
  travelStyles: z.array(z.enum(TRAVEL_STYLES)).max(TRAVEL_STYLES.length).default([]),
  gender: z.preprocess((v) => v || undefined, z.enum(GENDERS).optional()),

  // Contact details: shown only to people you share an accepted trip with.
  instagram: optionalText(31).pipe(
    z
      .string()
      .transform((v) => v.replace(/^@/, ""))
      .pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Enter your Instagram username"))
      .optional(),
  ),
  whatsapp: optionalText(20).pipe(
    z
      .string()
      .regex(/^\+?[0-9 ]{7,19}$/, "Use international format, e.g. +48 600 000 000")
      .optional(),
  ),
});

export type ProfileInput = z.input<typeof profileSchema>;
export type Profile = z.output<typeof profileSchema>;
