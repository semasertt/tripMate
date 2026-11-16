import "server-only";
import { db, schema } from "@tripmate/db";
import type { Profile } from "@tripmate/shared";

// Profile service: called by Server Actions now and by /api route handlers for mobile later.
// Callers pass the id of the already-authenticated user; never take it from client input.

export async function getProfile(userId: string) {
  const row = await db.query.profile.findFirst({
    where: (profile, { eq }) => eq(profile.userId, userId),
  });
  return row ?? null;
}

// The display name lives on the Better Auth user table and is updated through auth.api.
export async function upsertProfile(userId: string, input: Omit<Profile, "name">) {
  const values = {
    homeCity: input.homeCity,
    country: input.country,
    university: input.university ?? null,
    bio: input.bio ?? null,
    travelStyles: input.travelStyles,
    gender: input.gender ?? null,
    instagram: input.instagram ?? null,
    whatsapp: input.whatsapp ?? null,
  };

  await db
    .insert(schema.profile)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: schema.profile.userId, set: values });
}

// Whether the user can sign in with a password (Google-only accounts can't).
export async function hasPassword(userId: string) {
  const credential = await db.query.account.findFirst({
    columns: { id: true },
    where: (a, { and, eq }) => and(eq(a.userId, userId), eq(a.providerId, "credential")),
  });
  return Boolean(credential);
}
