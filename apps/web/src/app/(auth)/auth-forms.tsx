"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
  type AuthFormState,
} from "./actions";

const initial: AuthFormState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initial);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <FormAlert message={state.error} />

      <FormField id="name" label="Full name" error={errors.name}>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={state.values?.name}
          aria-invalid={!!errors.name}
          aria-describedby="name-message"
          required
        />
      </FormField>

      <FormField id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          aria-invalid={!!errors.email}
          aria-describedby="email-message"
          required
        />
      </FormField>

      <FormField id="password" label="Password" error={errors.password} hint="At least 8 characters">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          aria-describedby="password-message"
          required
        />
      </FormField>

      <div className="flex flex-col gap-space-xs">
        <label className="flex items-start gap-space-sm text-body-sm text-on-surface-variant">
          <input
            type="checkbox"
            name="acceptTerms"
            className="mt-0.5 size-4.5 shrink-0 accent-primary"
            aria-invalid={!!errors.acceptTerms}
            aria-describedby="acceptTerms-message"
          />
          <span>
            I&apos;m at least 18 years old and I accept the{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-primary hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.acceptTerms && (
          <p id="acceptTerms-message" className="text-body-sm text-error">
            {errors.acceptTerms[0]}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initial);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <FormAlert message={state.error} />

      <FormField id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          aria-invalid={!!errors.email}
          aria-describedby="email-message"
          required
        />
      </FormField>

      <div className="flex flex-col gap-space-sm">
        <FormField id="password" label="Password" error={errors.password}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby="password-message"
            required
          />
        </FormField>
        <Link href="/forgot-password" className="self-end text-label-sm text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, initial);
  const errors = state.fieldErrors ?? {};

  if (state.done) return <Done message={state.done} />;

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <FormAlert message={state.error} />
      <FormField id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          aria-invalid={!!errors.email}
          aria-describedby="email-message"
          required
        />
      </FormField>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormAlert message={state.error} />
      <FormField id="password" label="New password" error={errors.password} hint="At least 8 characters">
        <Input id="password" name="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby="password-message" />
      </FormField>
      <FormField id="confirmPassword" label="Repeat new password" error={errors.confirmPassword}>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          aria-describedby="confirmPassword-message"
        />
      </FormField>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}

export function GoogleButton() {
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await authClient.signIn.social({ provider: "google", callbackURL: "/trips", newUserCallbackURL: "/profile/edit" });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
      </svg>
      Continue with Google
    </Button>
  );
}

function Done({ message }: { message: string }) {
  return (
    <p role="status" className="flex items-start gap-space-sm rounded-xl bg-success/10 px-4 py-3 text-body-sm text-on-surface">
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#1f7a5a]" />
      {message}
    </p>
  );
}
