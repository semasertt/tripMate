import "server-only";
import { and, asc, db, desc, eq, ilike, ne, or, schema, sql } from "@tripmate/db";
import type {
  BudgetStyle,
  DurationWindow,
  GroupPreference,
  TravelStyle,
  TripData,
  TripStatus,
} from "@tripmate/shared";
import { assertEmailVerified, assertHost } from "./access";
import { notFound } from "./errors";
import { notBlockedSql } from "./safety";

const { trip, tripMember, tripApplication, user, profile, activity, expense } = schema;

// Departure date used for sorting/filtering: the exact start date, or the 1st of the target month.
const departureKey = sql<string>`coalesce(${trip.startDate}, to_date(${trip.targetMonth} || '-01', 'YYYY-MM-DD'))`;
const acceptedBuddies = sql<number>`(select count(*) from ${tripMember} where ${tripMember.tripId} = ${trip.id} and ${tripMember.role} = 'member')`.mapWith(Number);

function toTripValues(data: TripData) {
  const exact = data.dateMode === "exact";
  const isPublic = data.visibility === "public";

  return {
    visibility: data.visibility,
    title: data.title,
    destination: data.destination,
    departureCity: data.departureCity,
    dateMode: data.dateMode,
    startDate: exact ? (data.startDate ?? null) : null,
    endDate: exact ? (data.endDate ?? null) : null,
    targetMonth: exact ? null : (data.targetMonth ?? null),
    durationWindow: exact ? null : (data.durationWindow ?? null),
    budgetStyle: data.budgetStyle,
    budgetTarget: data.budgetTarget ?? null,
    currency: data.currency,
    travelStyles: data.travelStyles,
    buddiesWantedMin: isPublic ? (data.buddiesWantedMin ?? null) : null,
    buddiesWantedMax: isPublic ? (data.buddiesWantedMax ?? null) : null,
    groupPreference: isPublic ? data.groupPreference : ("everyone" as const),
    vibeDescription: data.vibeDescription ?? null,
  };
}

export async function createTrip(userId: string, data: TripData) {
  if (data.visibility === "public") await assertEmailVerified(userId);
  const id = crypto.randomUUID();
  // neon-http has no interactive transactions; batch runs both inserts in one transaction.
  await db.batch([
    db.insert(trip).values({ id, hostId: userId, ...toTripValues(data) }),
    db.insert(tripMember).values({ tripId: id, userId, role: "host" }),
  ]);
  return id;
}

export async function updateTrip(userId: string, tripId: string, data: TripData) {
  await assertHost(tripId, userId);
  if (data.visibility === "public") await assertEmailVerified(userId);
  await db.update(trip).set(toTripValues(data)).where(eq(trip.id, tripId));
}

export async function setTripStatus(userId: string, tripId: string, status: TripStatus) {
  await assertHost(tripId, userId);
  await db.update(trip).set({ status }).where(eq(trip.id, tripId));
}

export async function deleteTrip(userId: string, tripId: string) {
  await assertHost(tripId, userId);
  await db.delete(trip).where(eq(trip.id, tripId));
}

// Raw values for the edit form (host only).
export async function getTripForEdit(userId: string, tripId: string) {
  await assertHost(tripId, userId);
  const row = await db.query.trip.findFirst({ where: (t, { eq }) => eq(t.id, tripId) });
  if (!row) throw notFound();
  return row;
}

// --- Explore -------------------------------------------------------------------

export type ExploreFilters = {
  q?: string;
  from?: string;
  month?: string; // YYYY-MM
  budget?: BudgetStyle;
  group?: GroupPreference;
  duration?: DurationWindow;
  style?: TravelStyle;
  sort?: "upcoming" | "recent";
  hostId?: string; // not a URL filter; used by profile pages
  viewerId?: string; // hides trips of people the viewer blocked or was blocked by
};

const exactDays = sql`(${trip.endDate} - ${trip.startDate} + 1)`;
const durationRange: Record<DurationWindow, [number, number]> = {
  day_trip: [1, 1],
  weekend: [2, 3],
  short: [4, 6],
  long: [7, 365],
};

export async function listPublicTrips(filters: ExploreFilters) {
  const conditions = [
    eq(trip.visibility, "public"),
    or(eq(trip.status, "planning"), eq(trip.status, "confirmed")),
    sql`${departureKey} >= date_trunc('month', current_date)`,
  ];

  if (filters.q) {
    const pattern = `%${filters.q}%`;
    conditions.push(or(ilike(trip.destination, pattern), ilike(trip.title, pattern)));
  }
  if (filters.from) conditions.push(ilike(trip.departureCity, `%${filters.from}%`));
  if (filters.month) {
    conditions.push(
      or(eq(trip.targetMonth, filters.month), sql`to_char(${trip.startDate}, 'YYYY-MM') = ${filters.month}`),
    );
  }
  if (filters.hostId) conditions.push(eq(trip.hostId, filters.hostId));
  if (filters.viewerId) conditions.push(notBlockedSql(filters.viewerId, trip.hostId));
  if (filters.budget) conditions.push(eq(trip.budgetStyle, filters.budget));
  if (filters.group) conditions.push(eq(trip.groupPreference, filters.group));
  if (filters.style) conditions.push(sql`${filters.style} = any(${trip.travelStyles})`);
  if (filters.duration) {
    const [min, max] = durationRange[filters.duration];
    conditions.push(
      or(eq(trip.durationWindow, filters.duration), sql`${exactDays} between ${min} and ${max}`),
    );
  }

  return db
    .select({
      id: trip.id,
      title: trip.title,
      destination: trip.destination,
      departureCity: trip.departureCity,
      dateMode: trip.dateMode,
      startDate: trip.startDate,
      endDate: trip.endDate,
      targetMonth: trip.targetMonth,
      durationWindow: trip.durationWindow,
      budgetStyle: trip.budgetStyle,
      groupPreference: trip.groupPreference,
      travelStyles: trip.travelStyles,
      buddiesWantedMin: trip.buddiesWantedMin,
      buddiesWantedMax: trip.buddiesWantedMax,
      budgetTarget: trip.budgetTarget,
      currency: trip.currency,
      vibeDescription: trip.vibeDescription,
      acceptedBuddies,
      host: { id: user.id, name: user.name, image: user.image, university: profile.university, homeCity: profile.homeCity },
    })
    .from(trip)
    .innerJoin(user, eq(user.id, trip.hostId))
    .leftJoin(profile, eq(profile.userId, trip.hostId))
    .where(and(...conditions))
    .orderBy(filters.sort === "recent" ? desc(trip.createdAt) : asc(departureKey))
    .limit(60);
}

export const listPublicTripsByHost = (hostId: string, viewerId: string) => listPublicTrips({ hostId, viewerId });

export type ExploreTrip = Awaited<ReturnType<typeof listPublicTrips>>[number];

// --- My trips ------------------------------------------------------------------

export async function listMyTrips(userId: string) {
  return db
    .select({
      id: trip.id,
      title: trip.title,
      destination: trip.destination,
      departureCity: trip.departureCity,
      visibility: trip.visibility,
      status: trip.status,
      dateMode: trip.dateMode,
      startDate: trip.startDate,
      endDate: trip.endDate,
      targetMonth: trip.targetMonth,
      durationWindow: trip.durationWindow,
      budgetTarget: trip.budgetTarget,
      currency: trip.currency,
      role: tripMember.role,
      departure: departureKey,
      activitiesTotal: sql<number>`(select count(*) from ${activity} where ${activity.tripId} = ${trip.id})`.mapWith(Number),
      activitiesDone: sql<number>`(select count(*) from ${activity} where ${activity.tripId} = ${trip.id} and ${activity.isDone})`.mapWith(Number),
      spent: sql<number>`(select coalesce(sum(${expense.amount}), 0) from ${expense} where ${expense.tripId} = ${trip.id})`.mapWith(Number),
      acceptedBuddies,
      pendingApplications: sql<number>`(select count(*) from ${tripApplication} where ${tripApplication.tripId} = ${trip.id} and ${tripApplication.status} = 'pending')`.mapWith(Number),
    })
    .from(trip)
    .innerJoin(tripMember, and(eq(tripMember.tripId, trip.id), eq(tripMember.userId, userId)))
    .where(ne(trip.status, "cancelled"))
    .orderBy(asc(departureKey));
}

export type MyTrip = Awaited<ReturnType<typeof listMyTrips>>[number];
