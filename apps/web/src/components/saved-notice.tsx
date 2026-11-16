"use client";

import { CircleCheck, Compass, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";

// Shown after saving the profile (?saved=1), or as a welcome after first-time setup (?saved=welcome).
export function SavedNotice({ welcome }: { welcome: boolean }) {
  const [open, setOpen] = useState(true);

  // Drop ?saved from the URL so a refresh doesn't show the message again.
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (!open) return null;

  return (
    <div
      role="status"
      className="flex flex-col gap-space-md rounded-3xl border border-success/30 bg-success/10 p-space-md md:flex-row md:items-center md:p-space-lg"
    >
      <div className="flex flex-1 items-start gap-space-md">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-[#1f7a5a]" />
        <div>
          <p className="text-title-sm text-on-surface">{welcome ? "Your profile is ready — welcome to TripMate!" : "Profile saved"}</p>
          <p className="text-body-sm text-on-surface-variant">
            {welcome ? "This is how other travellers see you. What's next?" : "Your changes are live. This is how other travellers see you."}
          </p>
        </div>
      </div>
      {welcome ? (
        <div className="flex flex-wrap gap-space-sm">
          <Link href="/trips/new" className={buttonVariants({ size: "sm" })}>
            <Plus data-icon="inline-start" />
            Plan your first trip
          </Link>
          <Link href="/explore" className={buttonVariants({ size: "sm", variant: "outline" })}>
            <Compass data-icon="inline-start" />
            Explore trips
          </Link>
        </div>
      ) : (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => setOpen(false)}
          className="flex size-8 items-center justify-center self-end rounded-full text-on-surface-variant hover:bg-success/15 md:self-auto"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
