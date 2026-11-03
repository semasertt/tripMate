import "server-only";
import { and, db, eq, schema } from "@tripmate/db";
import { assertHost, getTripRole } from "./access";
import { conflict, forbidden, notFound } from "./errors";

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
  if (t.status !== "planning" && t.status !== "confirmed") throw conflict("This trip is no longer taking applications.");
  if (await getTripRole(tripId, userId)) throw conflict("You're already on this trip.");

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
