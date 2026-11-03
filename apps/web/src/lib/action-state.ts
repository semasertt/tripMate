import type { FieldErrors } from "@tripmate/shared";

// Return value of form Server Actions used with useActionState.
export type ActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
  // Echoed back on validation errors so the form keeps what was typed.
  values?: Record<string, unknown>;
  // Changes on every success, so dialogs can close after each submit.
  doneAt?: number;
};

export const initialActionState: ActionState = {};

// FormData → plain object. Keys in `arrays` collect every value (checkbox groups).
export function formValues(formData: FormData, arrays: string[] = []) {
  const values: Record<string, unknown> = {};
  for (const key of new Set(formData.keys())) {
    if (key.startsWith("$")) continue; // React's internal action fields
    values[key] = arrays.includes(key) ? formData.getAll(key) : formData.get(key);
  }
  for (const key of arrays) values[key] ??= [];
  return values;
}
