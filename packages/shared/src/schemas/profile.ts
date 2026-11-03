import { z } from "zod";

// Optional free-text field: empty input becomes undefined.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || undefined)
    .optional();

export const profileSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(60),
  homeCity: z.string().trim().min(2, "Required").max(80),
  country: z.string().trim().min(2, "Required").max(80),
  university: optionalText(120),
  bio: optionalText(300),
});

export type ProfileInput = z.input<typeof profileSchema>;
export type Profile = z.output<typeof profileSchema>;
