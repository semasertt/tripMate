import type { Metadata } from "next";
import Link from "next/link";
import { googleEnabled } from "@/lib/auth";
import { GoogleButton, SignUpForm } from "../auth-forms";
import { Divider } from "../auth-notices";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface">Create your account</h1>
        <p className="text-body-md text-secondary">Plan trips and find travel buddies.</p>
      </div>

      {googleEnabled && (
        <>
          <GoogleButton />
          <p className="-mt-space-sm text-center text-label-sm font-normal text-secondary">
            By continuing with Google you confirm you&apos;re 18+ and accept the{" "}
            <Link href="/terms" className="text-primary hover:underline">Terms</Link> and{" "}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </p>
          <Divider />
        </>
      )}

      <SignUpForm />

      <p className="text-center text-body-sm text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
