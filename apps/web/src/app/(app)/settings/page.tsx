import { Download, KeyRound, ShieldOff, Trash, UserX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { hasPassword as userHasPassword } from "@/server/profile";
import { listBlockedUsers } from "@/server/safety";
import { ChangePasswordForm, DeleteAccountDialog, UnblockButton } from "./settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Settings</h1>
        <p className="text-body-md text-secondary">Your account, privacy and data.</p>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const user = await requireUser();
  const [blocked, hasPassword] = await Promise.all([listBlockedUsers(user.id), userHasPassword(user.id)]);

  return (
    <>
      <Section icon={KeyRound} title="Password" subtitle={`Signed in as ${user.email}`}>
        {hasPassword ? (
          <ChangePasswordForm />
        ) : (
          <p className="text-body-sm text-secondary">You sign in with Google, so there&apos;s no TripMate password to change.</p>
        )}
      </Section>

      <Section icon={UserX} title="Blocked people" subtitle="They can't see your trips or profile, and you can't see theirs.">
        {blocked.length === 0 ? (
          <p className="text-body-sm text-secondary">You haven&apos;t blocked anyone.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-outline-variant/40">
            {blocked.map((b) => (
              <li key={b.id} className="flex items-center gap-space-md py-space-sm">
                <Avatar name={b.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={`/users/${b.id}`} className="text-label-md text-on-surface hover:text-primary">
                    {b.name}
                  </Link>
                  <p className="text-label-sm font-normal text-secondary">Blocked {formatDate(b.blockedAt)}</p>
                </div>
                <UnblockButton userId={b.id} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={Download} title="Your data" subtitle="Download everything TripMate stores about you (GDPR).">
        <a href="/api/me/export" className={buttonVariants({ variant: "outline", className: "w-fit" })}>
          <Download data-icon="inline-start" />
          Download my data (JSON)
        </a>
        <p className="text-body-sm text-secondary">
          Read how we use your data in the{" "}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </Section>

      <Section icon={ShieldOff} title="Delete account" subtitle="This permanently deletes your profile, your trips, plans, memories and photos." danger>
        <DeleteAccountDialog needsPassword={hasPassword} />
      </Section>
    </>
  );
}

function Section({
  icon: Icon,
  title,
  subtitle,
  danger,
  children,
}: {
  icon: typeof Trash;
  title: string;
  subtitle: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
      <div className="flex items-start gap-space-md">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${danger ? "bg-error-container text-error" : "bg-surface-container-low text-primary"}`}
        >
          <Icon className="size-4.5" />
        </span>
        <div>
          <h2 className="text-title-md text-on-surface">{title}</h2>
          <p className="text-body-sm text-secondary">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
