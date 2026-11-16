// Browser-side: shrink an image and re-encode it as JPEG before uploading. Re-encoding
// through a canvas also drops EXIF metadata such as GPS location.
export async function resizeImage(file: File, maxSize: number) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/jpeg", 0.85),
  );
  return { file: new File([blob], "image.jpg", { type: "image/jpeg" }), width, height };
}

export async function uploadImage(file: File, fields: Record<string, string>, maxSize = 1600) {
  const resized = await resizeImage(file, maxSize);
  const form = new FormData();
  form.set("file", resized.file);
  form.set("width", String(resized.width));
  form.set("height", String(resized.height));
  for (const [k, v] of Object.entries(fields)) form.set(k, v);

  const res = await fetch("/api/uploads", { method: "POST", body: form });
  if (!res.ok) {
    const { error } = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(error ?? "Upload failed");
  }
}
