import "server-only";
import { AwsClient } from "aws4fetch";

// Cloudflare R2 through its S3-compatible API. Objects are private; the app serves them
// through /api/media, which checks access and redirects to a short-lived signed URL.

const config = () => {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) return null;
  return {
    client: new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" }),
    base: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`,
  };
};

export const storageEnabled = () => config() !== null;

function requireConfig() {
  const c = config();
  if (!c) throw new Error("R2 storage is not configured");
  return c;
}

const objectUrl = (base: string, key: string) => `${base}/${key.split("/").map(encodeURIComponent).join("/")}`;

export async function putObject(key: string, body: ArrayBuffer, contentType: string) {
  const { client, base } = requireConfig();
  const res = await client.fetch(objectUrl(base, key), {
    method: "PUT",
    body,
    headers: { "Content-Type": contentType, "Cache-Control": "private, max-age=31536000, immutable" },
  });
  if (!res.ok) throw new Error(`R2 upload failed: ${res.status} ${await res.text()}`);
}

export async function deleteObject(key: string) {
  const c = config();
  if (!c) return;
  const res = await c.client.fetch(objectUrl(c.base, key), { method: "DELETE" });
  if (!res.ok && res.status !== 404) console.error(`R2 delete failed for ${key}: ${res.status}`);
}

// Pre-signed GET valid for an hour.
export async function signedGetUrl(key: string) {
  const { client, base } = requireConfig();
  const url = new URL(objectUrl(base, key));
  url.searchParams.set("X-Amz-Expires", "3600");
  const signed = await client.sign(url.toString(), { method: "GET", aws: { signQuery: true } });
  return signed.url;
}
