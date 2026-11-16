"use server";

import { db, eq, schema } from "@tripmate/db";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  toFieldErrors,
  type FieldErrors,
} from "@tripmate/shared";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type AuthFormState = {
  error?: string;
  fieldErrors?: FieldErrors;
  // Echoed back so the form keeps what was typed (never the password).
  values?: { name?: string; email?: string };
  // Shown instead of the form after a successful request (e.g. "check your inbox").
  done?: string;
};

export async function signUpAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData);
  const values = { name: String(raw.name ?? ""), email: String(raw.email ?? "") };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { name, email, password } = parsed.data;
  try {
    const { user } = await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: "/trips" },
      headers: await headers(),
    });
    await db.update(schema.user).set({ termsAcceptedAt: new Date() }).where(eq(schema.user.id, user.id));
  } catch (error) {
    return { error: authErrorMessage(error), values };
  }

  redirect("/profile/edit");
}

export async function signInAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData);
  const values = { email: String(raw.email ?? "") };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (error) {
    return { error: authErrorMessage(error), values };
  }

  redirect("/trips");
}

export async function forgotPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData);
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values: { email: String(raw.email ?? "") } };
  }

  try {
    await auth.api.requestPasswordReset({ body: { email: parsed.data.email, redirectTo: "/reset-password" } });
  } catch (error) {
    return { error: authErrorMessage(error) };
  }
  // Same answer whether or not the account exists, so emails can't be probed.
  return { done: `If an account exists for ${parsed.data.email}, we've sent a link to reset the password. It's valid for one hour.` };
}

export async function resetPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token: parsed.data.token } });
  } catch (error) {
    return { error: authErrorMessage(error) };
  }
  redirect("/login?reset=1");
}

function authErrorMessage(error: unknown): string {
  if (!(error instanceof APIError)) throw error;

  switch (error.body?.code) {
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Try logging in instead.";
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Wrong email or password.";
    case "INVALID_TOKEN":
      return "This reset link is invalid or has expired. Please request a new one.";
    default:
      return error.body?.message ?? "Something went wrong. Please try again.";
  }
}
