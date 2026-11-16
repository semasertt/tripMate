import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ResetPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Choose a new password" };

// Better Auth redirects here from the email link with ?token=… (or ?error=INVALID_TOKEN).
export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <div className="flex flex-col gap-space-lg">
      <h1 className="text-headline-lg-mobile text-on-surface">Choose a new password</h1>
      <Suspense>
        <Reset searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Reset({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <>
        <p className="text-body-md text-secondary">This reset link is invalid or has expired.</p>
        <Link href="/forgot-password" className={buttonVariants({ size: "lg" })}>
          Request a new link
        </Link>
      </>
    );
  }
  return <ResetPasswordForm token={token} />;
}
