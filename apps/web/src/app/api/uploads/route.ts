import { getSession } from "@/lib/session";
import { ServiceError } from "@/server/errors";
import { addPhoto, setAvatar } from "@/server/journal";
import { storageEnabled } from "@/server/storage";

// Image upload (multipart form): kind=avatar, or kind=photo with tripId and optional memoryId.
// The browser resizes images first, so uploads stay small and EXIF/GPS data is stripped.
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Please log in again." }, { status: 401 });
  if (!storageEnabled()) return Response.json({ error: "Photo uploads aren't set up yet." }, { status: 503 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });

  const number = (name: string) => {
    const n = Number(form.get(name));
    return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
  };

  try {
    if (form.get("kind") === "avatar") {
      await setAvatar(session.user.id, file);
    } else {
      const tripId = String(form.get("tripId") ?? "");
      const memoryId = form.get("memoryId") ? String(form.get("memoryId")) : undefined;
      await addPhoto(session.user.id, { tripId, memoryId }, file, { width: number("width"), height: number("height") });
    }
  } catch (error) {
    if (error instanceof ServiceError) return Response.json({ error: error.message }, { status: error.code === "not_found" ? 404 : 400 });
    console.error(error);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
