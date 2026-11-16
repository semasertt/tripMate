import "server-only";
import { db } from "@tripmate/db";
import type { MemberRole } from "@tripmate/shared";
import { emailEnabled } from "./email";
import { forbidden, notFound } from "./errors";

export type TripRole = MemberRole | null;

export async function getTripRole(tripId: string, userId: string): Promise<TripRole> {
  const member = await db.query.tripMember.findFirst({
    columns: { role: true },
    where: (m, { and, eq }) => and(eq(m.tripId, tripId), eq(m.userId, userId)),
  });
  return member?.role ?? null;
}

// Host and accepted buddies can edit the plan (transport, stays, activities, budget, checklist).
export async function assertMember(tripId: string, userId: string) {
  const role = await getTripRole(tripId, userId);
  if (!role) throw notFound();
  return role;
}

// Only the host changes trip settings, status and applications.
export async function assertHost(tripId: string, userId: string) {
  const role = await getTripRole(tripId, userId);
  if (!role) throw notFound();
  if (role !== "host") throw forbidden("Only the trip host can do that.");
}

// Publishing a public trip and applying to one need a confirmed email, but only when the app
// can actually send email (RESEND_API_KEY); otherwise nobody could ever confirm.
export async function assertEmailVerified(userId: string) {
  if (!emailEnabled()) return;
  const u = await db.query.user.findFirst({ columns: { emailVerified: true }, where: (u, { eq }) => eq(u.id, userId) });
  if (!u?.emailVerified) {
    throw forbidden("Please confirm your email address first — check your inbox for the link we sent you.");
  }
}
