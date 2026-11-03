import { z } from "zod";

// Form-friendly field helpers: HTML forms send "" for empty inputs and strings for numbers.

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const optionalMoney = () =>
  z.preprocess(emptyToUndefined, z.coerce.number().nonnegative().max(1_000_000).optional());

// "YYYY-MM-DDTHH:mm" from <input type="datetime-local">.
// Stored as UTC without conversion so a 07:15 departure shows as 07:15 for everyone.
export const optionalLocalDateTime = () =>
  z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a date and time")
      .transform((value) => new Date(`${value}:00Z`))
      .optional(),
  );
