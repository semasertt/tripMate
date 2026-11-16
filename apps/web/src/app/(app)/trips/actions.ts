"use server";

import {
  accommodationSchema,
  activitySchema,
  checklistItemSchema,
  expenseSchema,
  memorySchema,
  toFieldErrors,
  transportSchema,
  tripApplicationSchema,
  tripSchema,
  type TripStatus,
} from "@tripmate/shared";
import { redirect } from "next/navigation";
import { formValues, type ActionState } from "@/lib/action-state";
import { requireUser } from "@/lib/session";
import * as applications from "@/server/applications";
import { ServiceError } from "@/server/errors";
import * as journal from "@/server/journal";
import * as plan from "@/server/plan";
import { runAction, runService } from "@/server/run-action";
import * as trips from "@/server/trips";

// --- Trip ----------------------------------------------------------------------

// tripId is bound for edits and null for new trips.
export async function saveTripAction(tripId: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = formValues(formData, ["travelStyles"]);

  const parsed = tripSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  let id = tripId;
  try {
    if (id) await trips.updateTrip(user.id, id, parsed.data);
    else id = await trips.createTrip(user.id, parsed.data);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message, values };
    throw error;
  }
  redirect(`/trips/${id}`);
}

export async function setTripStatusAction(tripId: string, status: TripStatus) {
  const user = await requireUser();
  return runService(() => trips.setTripStatus(user.id, tripId, status));
}

export async function deleteTripAction(tripId: string): Promise<ActionState> {
  const user = await requireUser();
  const result = await runService(() => trips.deleteTrip(user.id, tripId));
  if (result.ok) redirect("/trips");
  return result;
}

// --- Applications ----------------------------------------------------------------

export async function applyAction(tripId: string, _prev: ActionState, formData: FormData) {
  return runAction(tripApplicationSchema, formValues(formData), (userId, data) =>
    applications.applyToTrip(userId, tripId, data.message),
  );
}

export async function withdrawApplicationAction(tripId: string) {
  const user = await requireUser();
  return runService(() => applications.withdrawApplication(user.id, tripId));
}

export async function decideApplicationAction(applicationId: string, accept: boolean) {
  const user = await requireUser();
  return runService(() => applications.decideApplication(user.id, applicationId, accept));
}

export async function leaveTripAction(tripId: string): Promise<ActionState> {
  const user = await requireUser();
  const result = await runService(() => applications.leaveTrip(user.id, tripId));
  if (result.ok) redirect("/trips");
  return result;
}

// --- Planner -------------------------------------------------------------------
// itemId is bound for edits and null for new items.

export async function saveTransportAction(tripId: string, itemId: string | null, _prev: ActionState, formData: FormData) {
  return runAction(transportSchema, formValues(formData), (userId, data) =>
    itemId ? plan.updateTransport(userId, tripId, itemId, data) : plan.addTransport(userId, tripId, data),
  );
}

export async function deleteTransportAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.deleteTransport(user.id, tripId, itemId));
}

export async function saveAccommodationAction(tripId: string, itemId: string | null, _prev: ActionState, formData: FormData) {
  return runAction(accommodationSchema, formValues(formData), (userId, data) =>
    itemId ? plan.updateAccommodation(userId, tripId, itemId, data) : plan.addAccommodation(userId, tripId, data),
  );
}

export async function deleteAccommodationAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.deleteAccommodation(user.id, tripId, itemId));
}

export async function saveActivityAction(tripId: string, itemId: string | null, _prev: ActionState, formData: FormData) {
  return runAction(activitySchema, formValues(formData), (userId, data) =>
    itemId ? plan.updateActivity(userId, tripId, itemId, data) : plan.addActivity(userId, tripId, data),
  );
}

export async function toggleActivityAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.toggleActivity(user.id, tripId, itemId));
}

export async function deleteActivityAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.deleteActivity(user.id, tripId, itemId));
}

export async function addExpenseAction(tripId: string, _prev: ActionState, formData: FormData) {
  return runAction(expenseSchema, formValues(formData), (userId, data) => plan.addExpense(userId, tripId, data));
}

export async function deleteExpenseAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.deleteExpense(user.id, tripId, itemId));
}

export async function addChecklistItemAction(tripId: string, _prev: ActionState, formData: FormData) {
  return runAction(checklistItemSchema, formValues(formData), (userId, data) =>
    plan.addChecklistItem(userId, tripId, data),
  );
}

export async function toggleChecklistItemAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.toggleChecklistItem(user.id, tripId, itemId));
}

export async function deleteChecklistItemAction(tripId: string, itemId: string) {
  const user = await requireUser();
  return runService(() => plan.deleteChecklistItem(user.id, tripId, itemId));
}

// --- Journal -------------------------------------------------------------------

export async function addMemoryAction(tripId: string, _prev: ActionState, formData: FormData) {
  return runAction(memorySchema, formValues(formData), (userId, data) => journal.addMemory(userId, tripId, data));
}

export async function deleteMemoryAction(tripId: string, memoryId: string) {
  const user = await requireUser();
  return runService(() => journal.deleteMemory(user.id, tripId, memoryId));
}

export async function deletePhotoAction(tripId: string, photoId: string) {
  const user = await requireUser();
  return runService(() => journal.deletePhoto(user.id, tripId, photoId));
}
