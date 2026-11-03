import { z } from "zod";

export type FieldErrors = Partial<Record<string, string[]>>;

// Per-field messages for showing validation errors next to form inputs.
export function toFieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}
