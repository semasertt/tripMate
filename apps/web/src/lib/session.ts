import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "./auth";

// Deduplicated per request: the header, page and actions can all ask for the session.
// connection() keeps the lookup out of the runtime prerender that Partial Prefetching runs:
// there the database query would be cut off when the prerender finishes and logged as an error.
export const getSession = cache(async () => {
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

// For pages and actions that need a signed-in user. Reads the request,
// so call it inside a <Suspense> boundary when rendering.
export async function requireUser() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session.user;
}
