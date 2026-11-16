import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { googleEnabled } from "@/lib/auth";
import { GoogleButton, SignInForm } from "../auth-forms";
import { Divider, ResetNotice } from "../auth-notices";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface">Welcome back</h1>
        <p className="text-body-md text-secondary">Log in to continue planning your trips.</p>
      </div>

      <Suspense>
        <ResetNotice />
      </Suspense>

      {googleEnabled && (
        <>
          <GoogleButton />
          <Divider />
        </>
      )}

      <SignInForm />

      <p className="text-center text-body-sm text-secondary">
        New to TripMate?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
