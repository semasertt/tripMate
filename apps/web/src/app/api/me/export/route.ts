import { exportUserData } from "@/server/export";
import { getSession } from "@/lib/session";

// GDPR data export: everything stored about the signed-in user, as a JSON download.
export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const data = await exportUserData(session.user.id);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="tripmate-data-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
