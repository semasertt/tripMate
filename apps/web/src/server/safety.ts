import "server-only";
import { and, db, eq, inArray, or, schema, sql } from "@tripmate/db";
import type { ReportReason } from "@tripmate/shared";
import { conflict, notFound } from "./errors";

const { userBlock, report, tripApplication, trip, user } = schema;

// True when either user has blocked the other.
export async function isBlockedEitherWay(a: string, b: string) {
  if (a === b) return false;
  const rows = await db
    .select({ blockerId: userBlock.blockerId })
    .from(userBlock)
    .where(
      or(
        and(eq(userBlock.blockerId, a), eq(userBlock.blockedId, b)),
        and(eq(userBlock.blockerId, b), eq(userBlock.blockedId, a)),
      ),
    );
  return rows.length > 0;
}

export async function hasBlocked(blockerId: string, blockedId: string) {
  const rows = await db
    .select({ blockerId: userBlock.blockerId })
    .from(userBlock)
    .where(and(eq(userBlock.blockerId, blockerId), eq(userBlock.blockedId, blockedId)));
  return rows.length > 0;
}

// SQL condition: the row's user is not blocked by, and has not blocked, the viewer.
export const notBlockedSql = (viewerId: string, otherUserId: unknown) =>
  sql`not exists (select 1 from ${userBlock} where (${userBlock.blockerId} = ${viewerId} and ${userBlock.blockedId} = ${otherUserId}) or (${userBlock.blockerId} = ${otherUserId} and ${userBlock.blockedId} = ${viewerId}))`;

export async function blockUser(blockerId: string, blockedId: string) {
  if (blockerId === blockedId) throw conflict("You can't block yourself.");
  const target = await db.query.user.findFirst({ columns: { id: true }, where: (u, { eq }) => eq(u.id, blockedId) });
  if (!target) throw notFound("User");

  await db.insert(userBlock).values({ blockerId, blockedId }).onConflictDoNothing();

  // Pending requests between the two on the blocker's trips are declined.
  const hostedTrips = db.select({ id: trip.id }).from(trip).where(eq(trip.hostId, blockerId));
  await db
    .update(tripApplication)
    .set({ status: "rejected", decidedAt: new Date() })
    .where(
      and(
        eq(tripApplication.applicantId, blockedId),
        eq(tripApplication.status, "pending"),
        inArray(tripApplication.tripId, hostedTrips),
      ),
    );
}

export async function unblockUser(blockerId: string, blockedId: string) {
  await db.delete(userBlock).where(and(eq(userBlock.blockerId, blockerId), eq(userBlock.blockedId, blockedId)));
}

export async function listBlockedUsers(blockerId: string) {
  return db
    .select({ id: user.id, name: user.name, blockedAt: userBlock.createdAt })
    .from(userBlock)
    .innerJoin(user, eq(user.id, userBlock.blockedId))
    .where(eq(userBlock.blockerId, blockerId))
    .orderBy(userBlock.createdAt);
}

export async function createReport(
  reporterId: string,
  data: { targetUserId: string; targetTripId?: string; reason: ReportReason; details?: string },
) {
  if (reporterId === data.targetUserId) throw conflict("You can't report yourself.");
  const target = await db.query.user.findFirst({ columns: { id: true }, where: (u, { eq }) => eq(u.id, data.targetUserId) });
  if (!target) throw notFound("User");

  await db.insert(report).values({
    reporterId,
    targetUserId: data.targetUserId,
    targetTripId: data.targetTripId ?? null,
    reason: data.reason,
    details: data.details ?? null,
  });
}

// --- Admin -----------------------------------------------------------------------

export const isAdmin = (email: string) =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());

export async function listReports(status: "open" | "resolved") {
  return db.query.report.findMany({
    where: (r, { eq }) => eq(r.status, status),
    with: {
      reporter: { columns: { id: true, name: true, email: true } },
      targetUser: { columns: { id: true, name: true, email: true } },
      targetTrip: { columns: { id: true, title: true } },
    },
    orderBy: (r, { desc }) => desc(r.createdAt),
    limit: 100,
  });
}

export async function resolveReport(reportId: string) {
  await db.update(report).set({ status: "resolved", resolvedAt: new Date() }).where(eq(report.id, reportId));
}
