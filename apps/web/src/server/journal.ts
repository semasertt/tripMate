import "server-only";
import { and, db, eq, schema, sql } from "@tripmate/db";
import type { MemoryData } from "@tripmate/shared";
import { assertMember, getTripRole } from "./access";
import { forbidden, notFound } from "./errors";
import { deleteObject, putObject } from "./storage";

// Travel journal: memories and photos are shared with everyone on the trip.

const { memory, photo, tripMember, trip, user } = schema;

export async function addMemory(userId: string, tripId: string, data: MemoryData) {
  await assertMember(tripId, userId);
  await db.insert(memory).values({ tripId, authorId: userId, memoryDate: data.memoryDate, place: data.place ?? null, body: data.body });
}

// The author or the trip host can delete a memory (its photos go with it).
export async function deleteMemory(userId: string, tripId: string, memoryId: string) {
  const role = await assertMember(tripId, userId);
  const row = await db.query.memory.findFirst({
    columns: { authorId: true },
    where: (m, { and, eq }) => and(eq(m.id, memoryId), eq(m.tripId, tripId)),
  });
  if (!row) throw notFound("Memory");
  if (row.authorId !== userId && role !== "host") throw forbidden("Only the author or the host can delete this memory.");

  const photos = await db.select({ key: photo.key }).from(photo).where(eq(photo.memoryId, memoryId));
  await db.delete(memory).where(eq(memory.id, memoryId));
  await Promise.all(photos.map((p) => deleteObject(p.key)));
}

export async function getJournal(tripId: string) {
  const [memories, loosePhotos] = await Promise.all([
    db.query.memory.findMany({
      where: (m, { eq }) => eq(m.tripId, tripId),
      with: {
        author: { columns: { id: true, name: true } },
        photos: { orderBy: (p, { asc }) => asc(p.createdAt) },
      },
      orderBy: (m, { asc }) => [asc(m.memoryDate), asc(m.createdAt)],
    }),
    db.query.photo.findMany({
      where: (p, { and, eq, isNull }) => and(eq(p.tripId, tripId), isNull(p.memoryId)),
      orderBy: (p, { asc }) => asc(p.createdAt),
    }),
  ]);
  return { memories, loosePhotos };
}

export type Journal = Awaited<ReturnType<typeof getJournal>>;

// Memories from earlier years on today's date, across all the user's trips.
export async function getOnThisDay(userId: string) {
  return db
    .select({
      id: memory.id,
      body: memory.body,
      place: memory.place,
      memoryDate: memory.memoryDate,
      tripId: trip.id,
      tripTitle: trip.title,
      destination: trip.destination,
      authorName: user.name,
      yearsAgo: sql<number>`(extract(year from current_date) - extract(year from ${memory.memoryDate}))::int`,
      photoKey: sql<string | null>`(select ${photo.key} from ${photo} where ${photo.memoryId} = ${memory.id} order by ${photo.createdAt} limit 1)`,
    })
    .from(memory)
    .innerJoin(trip, eq(trip.id, memory.tripId))
    .innerJoin(tripMember, and(eq(tripMember.tripId, memory.tripId), eq(tripMember.userId, userId)))
    .innerJoin(user, eq(user.id, memory.authorId))
    .where(
      and(
        sql`to_char(${memory.memoryDate}, 'MM-DD') = to_char(current_date, 'MM-DD')`,
        sql`${memory.memoryDate} < date_trunc('year', current_date)`,
      ),
    )
    .orderBy(memory.memoryDate)
    .limit(5);
}

// --- Photos ------------------------------------------------------------------------

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function checkImage(file: File) {
  if (!EXTENSIONS[file.type]) throw forbidden("Only JPEG, PNG or WebP images can be uploaded.");
  if (file.size > MAX_UPLOAD_BYTES) throw forbidden("That image is too large (max 8 MB).");
  return EXTENSIONS[file.type]!;
}

export async function addPhoto(
  userId: string,
  target: { tripId: string; memoryId?: string },
  file: File,
  size: { width?: number; height?: number },
) {
  await assertMember(target.tripId, userId);
  if (target.memoryId) {
    const m = await db.query.memory.findFirst({
      columns: { id: true },
      where: (m, { and, eq }) => and(eq(m.id, target.memoryId!), eq(m.tripId, target.tripId)),
    });
    if (!m) throw notFound("Memory");
  }
  const ext = checkImage(file);
  const key = `photos/${target.tripId}/${crypto.randomUUID()}.${ext}`;
  await putObject(key, await file.arrayBuffer(), file.type);
  await db.insert(photo).values({
    tripId: target.tripId,
    memoryId: target.memoryId ?? null,
    uploaderId: userId,
    key,
    width: size.width ?? null,
    height: size.height ?? null,
  });
}

export async function deletePhoto(userId: string, tripId: string, photoId: string) {
  const role = await assertMember(tripId, userId);
  const row = await db.query.photo.findFirst({ where: (p, { and, eq }) => and(eq(p.id, photoId), eq(p.tripId, tripId)) });
  if (!row) throw notFound("Photo");
  if (row.uploaderId !== userId && role !== "host") throw forbidden("Only the uploader or the host can delete this photo.");
  await db.delete(photo).where(eq(photo.id, photoId));
  await deleteObject(row.key);
}

// /api/media access check: avatars are visible to any signed-in user, trip photos only to its members.
export async function canViewMedia(userId: string, key: string) {
  if (key.startsWith("avatars/")) return true;
  if (!key.startsWith("photos/")) return false;
  const row = await db.query.photo.findFirst({ columns: { tripId: true }, where: (p, { eq }) => eq(p.key, key) });
  return row ? (await getTripRole(row.tripId, userId)) !== null : false;
}

// --- Avatar --------------------------------------------------------------------------

export async function setAvatar(userId: string, file: File) {
  const ext = checkImage(file);
  const key = `avatars/${userId}/${crypto.randomUUID()}.${ext}`;
  await putObject(key, await file.arrayBuffer(), file.type);
  const [old] = await db.select({ image: user.image }).from(user).where(eq(user.id, userId));
  await db.update(user).set({ image: key }).where(eq(user.id, userId));
  if (old?.image?.startsWith("avatars/")) await deleteObject(old.image);
}

export async function removeAvatar(userId: string) {
  const [old] = await db.select({ image: user.image }).from(user).where(eq(user.id, userId));
  await db.update(user).set({ image: null }).where(eq(user.id, userId));
  if (old?.image?.startsWith("avatars/")) await deleteObject(old.image);
}
