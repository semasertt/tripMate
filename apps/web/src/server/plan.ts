import "server-only";
import { and, db, eq, schema, sql } from "@tripmate/db";
import type {
  AccommodationData,
  ActivityData,
  ChecklistItemData,
  ExpenseData,
  TransportData,
} from "@tripmate/shared";
import { assertMember } from "./access";

// Planner items. Every function checks that the user is on the trip, and every
// update/delete is scoped by tripId so an item id from another trip can't be touched.

const { transport, accommodation, activity, expense, checklistItem } = schema;

// Optional form fields arrive as undefined; store them as NULL so edits can clear a value.
type Nullified<T> = { [K in keyof T]-?: undefined extends T[K] ? Exclude<T[K], undefined> | null : T[K] };
const nullify = <T extends object>(data: T) =>
  Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v ?? null])) as Nullified<T>;

// Transport

export async function addTransport(userId: string, tripId: string, data: TransportData) {
  await assertMember(tripId, userId);
  await db.insert(transport).values({ tripId, ...nullify(data) });
}

export async function updateTransport(userId: string, tripId: string, id: string, data: TransportData) {
  await assertMember(tripId, userId);
  await db
    .update(transport)
    .set({ ...nullify(data) })
    .where(and(eq(transport.id, id), eq(transport.tripId, tripId)));
}

export async function deleteTransport(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db.delete(transport).where(and(eq(transport.id, id), eq(transport.tripId, tripId)));
}

// Accommodation

export async function addAccommodation(userId: string, tripId: string, data: AccommodationData) {
  await assertMember(tripId, userId);
  await db.insert(accommodation).values({ tripId, ...nullify(data) });
}

export async function updateAccommodation(userId: string, tripId: string, id: string, data: AccommodationData) {
  await assertMember(tripId, userId);
  await db
    .update(accommodation)
    .set({ ...nullify(data) })
    .where(and(eq(accommodation.id, id), eq(accommodation.tripId, tripId)));
}

export async function deleteAccommodation(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db.delete(accommodation).where(and(eq(accommodation.id, id), eq(accommodation.tripId, tripId)));
}

// Activities

export async function addActivity(userId: string, tripId: string, data: ActivityData) {
  await assertMember(tripId, userId);
  await db.insert(activity).values({ tripId, ...nullify(data) });
}

export async function updateActivity(userId: string, tripId: string, id: string, data: ActivityData) {
  await assertMember(tripId, userId);
  await db
    .update(activity)
    .set({ ...nullify(data) })
    .where(and(eq(activity.id, id), eq(activity.tripId, tripId)));
}

export async function toggleActivity(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db
    .update(activity)
    .set({ isDone: sql`not ${activity.isDone}` })
    .where(and(eq(activity.id, id), eq(activity.tripId, tripId)));
}

export async function deleteActivity(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db.delete(activity).where(and(eq(activity.id, id), eq(activity.tripId, tripId)));
}

// Expenses

export async function addExpense(userId: string, tripId: string, data: ExpenseData) {
  await assertMember(tripId, userId);
  await db.insert(expense).values({
    tripId,
    paidById: userId,
    category: data.category,
    amount: data.amount,
    description: data.description ?? null,
  });
}

export async function deleteExpense(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db.delete(expense).where(and(eq(expense.id, id), eq(expense.tripId, tripId)));
}

// Checklist

export async function addChecklistItem(userId: string, tripId: string, data: ChecklistItemData) {
  await assertMember(tripId, userId);
  await db.insert(checklistItem).values({ tripId, label: data.label });
}

export async function toggleChecklistItem(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db
    .update(checklistItem)
    .set({ isDone: sql`not ${checklistItem.isDone}` })
    .where(and(eq(checklistItem.id, id), eq(checklistItem.tripId, tripId)));
}

export async function deleteChecklistItem(userId: string, tripId: string, id: string) {
  await assertMember(tripId, userId);
  await db.delete(checklistItem).where(and(eq(checklistItem.id, id), eq(checklistItem.tripId, tripId)));
}
