import "server-only";
import { and, db, eq, schema } from "@tripmate/db";
import { assertEmailVerified, assertHost, getTripRole } from "./access";
import { conflict, forbidden, notFound } from "./errors";
import { notifyDecision, notifyNewApplication } from "./notifications";
import { isBlockedEitherWay } from "./safety";

const { tripApplication, tripMember } = schema;

async function countBuddies(tripId: string) {
  const rows = await db
    .select({ userId: tripMember.userId })
    .from(tripMember)
    .where(and(eq(tripMember.tripId, tripId), eq(tripMember.role, "member")));
  return rows.length;
}

export async function applyToTrip(userId: string, tripId: string, message: string) {
  const t = await db.query.trip.findFirst({ where: (t, { eq }) => eq(t.id, tripId) });
  if (!t || t.visibility !== "public") throw notFound();
  if (await isBlockedEitherWay(userId, t.hostId)) throw notFound();
  if (t.status !== "planning" && t.status !== "confirmed") throw conflict("This trip is no longer taking applications.");
  if (await getTripRole(tripId, userId)) throw conflict("You're already on this trip.");
  await assertEmailVerified(userId);

  if (t.groupPreference !== "everyone") {
    const me = await db.query.profile.findFirst({
      columns: { gender: true },
      where: (p, { eq }) => eq(p.userId, userId),
    });
    const required = t.groupPreference === "women_only" ? "woman" : "man";
    if (me?.gender !== required) {
      throw forbidden(
        `This trip is for ${t.groupPreference === "women_only" ? "women" : "men"} only. You can set your gender in your profile.`,
      );
    }
  }

  if (t.buddiesWantedMax && (await countBuddies(tripId)) >= t.buddiesWantedMax) {
    throw conflict("All spots on this trip are taken.");
  }

  const existing = await db.query.tripApplication.findFirst({
    where: (a, { and, eq }) => and(eq(a.tripId, tripId), eq(a.applicantId, userId)),
  });
  if (existing?.status === "pending") throw conflict("You've already applied to this trip.");
  if (existing?.status === "rejected") throw conflict("The host has declined your request for this trip.");

  if (existing) {
    // Re-applying after withdrawing.
    await db
      .update(tripApplication)
      .set({ status: "pending", message, decidedAt: null })
      .where(eq(tripApplication.id, existing.id));
  } else {
    await db.insert(tripApplication).values({ tripId, applicantId: userId, message });
  }
  notifyNewApplication(tripId, userId);
}

export async function withdrawApplication(userId: string, tripId: string) {
  await db
    .update(tripApplication)
    .set({ status: "withdrawn" })
    .where(
      and(
        eq(tripApplication.tripId, tripId),
        eq(tripApplication.applicantId, userId),
        eq(tripApplication.status, "pending"),
      ),
    );
}

export async function decideApplication(hostId: string, applicationId: string, accept: boolean) {
  const application = await db.query.tripApplication.findFirst({
    where: (a, { eq }) => eq(a.id, applicationId),
  });
  if (!application) throw notFound("Application");
  await assertHost(application.tripId, hostId);
  if (application.status !== "pending") throw conflict("This application was already handled.");

  if (!accept) {
    await db
      .update(tripApplication)
      .set({ status: "rejected", decidedAt: new Date() })
      .where(eq(tripApplication.id, applicationId));
    notifyDecision(application.tripId, application.applicantId, false);
    return;
  }

  const t = await db.query.trip.findFirst({
    columns: { buddiesWantedMax: true },
    where: (t, { eq }) => eq(t.id, application.tripId),
  });
  if (t?.buddiesWantedMax && (await countBuddies(application.tripId)) >= t.buddiesWantedMax) {
    throw conflict("All spots are filled. Increase the group size in trip settings to accept more buddies.");
  }

  await db.batch([
    db
      .update(tripApplication)
      .set({ status: "accepted", decidedAt: new Date() })
      .where(eq(tripApplication.id, applicationId)),
    db
      .insert(tripMember)
      .values({ tripId: application.tripId, userId: application.applicantId, role: "member" })
      .onConflictDoNothing(),
  ]);
  notifyDecision(application.tripId, application.applicantId, true);
}

// A buddy leaves a trip they were accepted to. The host deletes the trip instead.
export async function leaveTrip(userId: string, tripId: string) {
  const role = await getTripRole(tripId, userId);
  if (!role) throw notFound();
  if (role === "host") throw forbidden("Hosts can't leave their own trip.");

  await db.batch([
    db.delete(tripMember).where(and(eq(tripMember.tripId, tripId), eq(tripMember.userId, userId))),
    db
      .update(tripApplication)
      .set({ status: "withdrawn" })
      .where(and(eq(tripApplication.tripId, tripId), eq(tripApplication.applicantId, userId))),
  ]);
}

// Requests the user has sent to other people's trips (for their profile page).
export async function listMyApplications(userId: string) {
  return db.query.tripApplication.findMany({
    columns: { id: true, status: true, createdAt: true, decidedAt: true },
    where: (a, { and, eq, inArray }) => and(eq(a.applicantId, userId), inArray(a.status, ["pending", "rejected"])),
    with: {
      trip: {
        columns: { id: true, title: true, destination: true, dateMode: true, startDate: true, endDate: true, targetMonth: true, durationWindow: true },
        with: { host: { columns: { name: true } } },
      },
    },
    orderBy: (a, { desc }) => desc(a.createdAt),
  });
}
