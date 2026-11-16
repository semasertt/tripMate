import { MailWarning } from "lucide-react";
import { getSession } from "@/lib/session";
import { emailEnabled } from "@/server/email";
import { ResendVerificationButton } from "./resend-verification-button";

// Reminder for signed-in users who haven't confirmed their email yet. Hidden while email
// sending isn't configured, since confirmation isn't required then either.
export async function VerifyEmailBanner() {
  if (!emailEnabled()) return null;
  const session = await getSession();
  if (!session || session.user.emailVerified) return null;

  return (
    <div className="border-b border-tertiary/20 bg-tertiary-fixed/40">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-space-md gap-y-space-xs px-margin-mobile py-space-sm md:px-margin">
        <MailWarning className="size-4 shrink-0 text-tertiary" />
        <p className="flex-1 text-body-sm text-on-surface">
          Please confirm your email — we sent a link to <strong className="font-semibold">{session.user.email}</strong>.
          You need it to publish trips and join others.
        </p>
        <ResendVerificationButton />
      </div>
    </div>
  );
}
