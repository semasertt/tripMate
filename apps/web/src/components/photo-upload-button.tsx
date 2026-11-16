"use client";

import { ImagePlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/lib/upload-image";

// Picks one or more images, uploads them one by one, then refreshes the page.
export function PhotoUploadButton({
  fields,
  label = "Add photos",
  multiple = true,
  maxSize,
  ...props
}: Omit<ComponentProps<typeof Button>, "onClick"> & {
  fields: Record<string, string>;
  label?: string;
  multiple?: boolean;
  maxSize?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    try {
      for (const [i, file] of [...files].entries()) {
        setProgress(files.length > 1 ? `Uploading ${i + 1}/${files.length}…` : "Uploading…");
        await uploadImage(file, fields, maxSize);
      }
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        multiple={multiple}
        className="sr-only"
        onChange={(e) => onFiles(e.target.files)}
      />
      <Button type="button" disabled={progress !== null} onClick={() => input.current?.click()} {...props}>
        <ImagePlus data-icon="inline-start" />
        {progress ?? label}
      </Button>
    </>
  );
}
