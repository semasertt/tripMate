import "server-only";
import { db, eq, or, schema, sql } from "@tripmate/db";
import { deleteObject } from "./storage";

const { photo, trip, user } = schema;

// Media URLs go through /api/media so access is checked on every view.
export const mediaUrl = (key: string | null | undefined) => (key ? `/api/media/${key}` : null);

// Every R2 object that disappears with this account: the avatar, photos they uploaded,
// and photos in trips they host (those trips are deleted with them).
export async function userFileKeys(userId: string) {
  const [u] = await db.select({ image: user.image }).from(user).where(eq(user.id, userId));
  const photos = await db
    .select({ key: photo.key })
    .from(photo)
    .where(
      or(
        eq(photo.uploaderId, userId),
        sql`${photo.tripId} in (select ${trip.id} from ${trip} where ${trip.hostId} = ${userId})`,
      ),
    );
  return [u?.image, ...photos.map((p) => p.key)].filter((k): k is string => Boolean(k?.includes("/")));
}

export async function deleteUserFiles(keys: string[]) {
  await Promise.all(keys.map((key) => deleteObject(key)));
}
