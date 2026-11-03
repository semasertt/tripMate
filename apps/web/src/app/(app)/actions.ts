"use server";

import { profileSchema, toFieldErrors, type FieldErrors, type ProfileInput } from "@tripmate/shared";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { upsertProfile } from "@/server/profile";

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

export type ProfileFormState = {
  fieldErrors?: FieldErrors;
  values?: Partial<ProfileInput>;
};

export async function saveProfileAction(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const user = await requireUser();
  const values = Object.fromEntries(formData) as Record<string, string>;

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { name, ...profile } = parsed.data;
  if (name !== user.name) {
    await auth.api.updateUser({ body: { name }, headers: await headers() });
  }
  await upsertProfile(user.id, profile);

  redirect("/dashboard");
}
