"use client";

import { CircleCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";

// "?reset=1" after a successful password reset.
export function ResetNotice() {
  if (useSearchParams().get("reset") !== "1") return null;
  return (
    <p role="status" className="flex items-center gap-space-sm rounded-xl bg-success/10 px-4 py-3 text-body-sm text-on-surface">
      <CircleCheck className="size-4 shrink-0 text-[#1f7a5a]" />
      Your password was changed. Log in with the new one.
    </p>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-space-md text-label-sm text-secondary">
      <span className="h-px flex-1 bg-outline-variant" />
      or
      <span className="h-px flex-1 bg-outline-variant" />
    </div>
  );
}
