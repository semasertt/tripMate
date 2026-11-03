"use server";

import { signInSchema, signUpSchema, toFieldErrors, type FieldErrors } from "@tripmate/shared";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type AuthFormState = {
  error?: string;
  fieldErrors?: FieldErrors;
  // Echoed back so the form keeps what was typed (never the password).
  values?: { name?: string; email?: string };
};

export async function signUpAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData);
  const values = { name: String(raw.name ?? ""), email: String(raw.email ?? "") };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  try {
    await auth.api.signUpEmail({ body: parsed.data, headers: await headers() });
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

  redirect("/dashboard");
}

function authErrorMessage(error: unknown): string {
  if (!(error instanceof APIError)) throw error;

  switch (error.body?.code) {
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Try logging in instead.";
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Wrong email or password.";
    default:
      return error.body?.message ?? "Something went wrong. Please try again.";
  }
}
