import "server-only";
import { toFieldErrors } from "@tripmate/shared";
import { refresh } from "next/cache";
import type { z } from "zod";
import { type ActionState } from "@/lib/action-state";
import { requireUser } from "@/lib/session";
import { ServiceError } from "./errors";

// Shared body of the planner/trip Server Actions: authenticate, validate, call the
// service, turn expected failures into a message, and refresh the page on success.
export async function runAction<S extends z.ZodType>(
  schema: S,
  values: Record<string, unknown>,
  run: (userId: string, data: z.output<S>) => Promise<unknown>,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  return runService(() => run(user.id, parsed.data), values);
}

export async function runService(run: () => Promise<unknown>, values?: Record<string, unknown>): Promise<ActionState> {
  try {
    await run();
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message, values };
    throw error;
  }
  refresh();
  return { ok: true, doneAt: Date.now() };
}
