import "server-only";
import { db } from "@tripmate/db";
import type { TripRole } from "./access";
import { mediaUrl } from "./media";
import { hasBlocked, isBlockedEitherWay } from "./safety";

type ProfileRow = NonNullable<Awaited<ReturnType<typeof db.query.profile.findFirst>>>;

// What other users may see of a profile. Contacts are added only for fellow trip members.
function publicPerson(
  u: { id: string; name: string; image: string | null; profile: ProfileRow | null },
  includeContacts: boolean,
) {
  return {
    id: u.id,
    name: u.name,
    image: mediaUrl(u.image),
    homeCity: u.profile?.homeCity ?? null,
    country: u.profile?.country ?? null,
    university: u.profile?.university ?? null,
    bio: u.profile?.bio ?? null,
    travelStyles: u.profile?.travelStyles ?? [],
    contacts: includeContacts
      ? { instagram: u.profile?.instagram ?? null, whatsapp: u.profile?.whatsapp ?? null }
      : null,
  };
}

export type Person = ReturnType<typeof publicPerson>;

const personColumns = { columns: { id: true, name: true, image: true }, with: { profile: true } } as const;

// Everything the trip page needs for this viewer, or null if they may not see the trip.
export async function getTripView(tripId: string, viewerId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(tripId)) return null;

  const row = await db.query.trip.findFirst({
    where: (t, { eq }) => eq(t.id, tripId),
    with: {
      host: personColumns,
      members: { with: { user: personColumns }, orderBy: (m, { asc }) => asc(m.joinedAt) },
    },
  });
  if (!row) return null;

  const role: TripRole = row.members.find((m) => m.userId === viewerId)?.role ?? null;
  if (row.visibility === "private" && !role) return null;
  if (!role && (await isBlockedEitherWay(viewerId, row.hostId))) return null;

  const isMember = role !== null;
  const { host, members, ...trip } = row;

  const myApplication = isMember
    ? null
    : await db.query.tripApplication.findFirst({
        columns: { id: true, status: true, message: true, createdAt: true },
        where: (a, { and, eq }) => and(eq(a.tripId, tripId), eq(a.applicantId, viewerId)),
      });

  return {
    trip,
    role,
    host: publicPerson(host, isMember),
    members: members.map((m) => ({
      role: m.role,
      joinedAt: m.joinedAt,
      person: publicPerson(m.user, isMember),
    })),
    acceptedBuddies: members.filter((m) => m.role === "member").length,
    myApplication: myApplication ?? null,
  };
}

export type TripView = NonNullable<Awaited<ReturnType<typeof getTripView>>>;

// Planner data, for members only (call after getTripView confirmed membership).
export async function getTripPlan(tripId: string) {
  const [transports, accommodations, activities, expenses, checklist] = await Promise.all([
    db.query.transport.findMany({
      where: (t, { eq }) => eq(t.tripId, tripId),
      orderBy: (t, { asc }) => [asc(t.departAt), asc(t.createdAt)],
    }),
    db.query.accommodation.findMany({
      where: (a, { eq }) => eq(a.tripId, tripId),
      orderBy: (a, { asc }) => [asc(a.checkInAt), asc(a.createdAt)],
    }),
    db.query.activity.findMany({
      where: (a, { eq }) => eq(a.tripId, tripId),
      orderBy: (a, { asc }) => [asc(a.dayIndex), asc(a.startTime), asc(a.createdAt)],
    }),
    db.query.expense.findMany({
      where: (e, { eq }) => eq(e.tripId, tripId),
      with: { paidBy: { columns: { id: true, name: true } } },
      orderBy: (e, { desc }) => desc(e.spentAt),
    }),
    db.query.checklistItem.findMany({
      where: (c, { eq }) => eq(c.tripId, tripId),
      orderBy: (c, { asc }) => [asc(c.sortOrder), asc(c.createdAt)],
    }),
  ]);

  return { transports, accommodations, activities, expenses, checklist };
}

export type TripPlan = Awaited<ReturnType<typeof getTripPlan>>;

// Pending applications with the applicant's public profile (host only; caller checks).
export async function getPendingApplications(tripId: string) {
  const rows = await db.query.tripApplication.findMany({
    where: (a, { and, eq }) => and(eq(a.tripId, tripId), eq(a.status, "pending")),
    with: { applicant: personColumns },
    orderBy: (a, { asc }) => asc(a.createdAt),
  });
  return rows.map((a) => ({
    id: a.id,
    message: a.message,
    createdAt: a.createdAt,
    person: publicPerson(a.applicant, false),
  }));
}

export type PendingApplication = Awaited<ReturnType<typeof getPendingApplications>>[number];

// A user's public profile. Hidden from people they blocked; people the viewer blocked
// are still shown (with an unblock option) so the block can be undone.
export async function getPublicProfile(userId: string, viewerId: string) {
  if (userId !== viewerId && (await hasBlocked(userId, viewerId))) return null;
  const u = await db.query.user.findFirst({
    where: (u, { eq }) => eq(u.id, userId),
    ...personColumns,
  });
  if (!u) return null;
  return { ...publicPerson(u, false), blockedByViewer: userId !== viewerId && (await hasBlocked(viewerId, userId)) };
}
