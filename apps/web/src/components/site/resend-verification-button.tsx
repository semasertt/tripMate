"use client";

import { useState, useTransition } from "react";
import { resendVerificationAction } from "@/app/(app)/account-actions";

export function ResendVerificationButton() {
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  if (sent) return <span className="text-label-sm text-[#1f7a5a]">Sent — check your inbox</span>;

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await resendVerificationAction();
          setSent(true);
        })
      }
      className="text-label-sm text-tertiary underline-offset-2 hover:underline disabled:opacity-50"
    >
      {pending ? "Sending…" : "Resend email"}
    </button>
  );
}
