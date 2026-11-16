import { getSession } from "@/lib/session";
import { canViewMedia } from "@/server/journal";
import { signedGetUrl, storageEnabled } from "@/server/storage";

// Serves a private R2 object: checks the viewer may see it, then redirects to a signed URL.
export async function GET(_request: Request, { params }: RouteContext<"/api/media/[...key]">) {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });
  if (!storageEnabled()) return new Response("Not found", { status: 404 });

  const key = (await params).key.join("/");
  if (!(await canViewMedia(session.user.id, key))) return new Response("Not found", { status: 404 });

  return new Response(null, {
    status: 302,
    headers: { Location: await signedGetUrl(key), "Cache-Control": "private, max-age=3000" },
  });
}
