"use server";

import { profileSchema, toFieldErrors } from "@tripmate/shared";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { formValues, type ActionState } from "@/lib/action-state";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { upsertProfile } from "@/server/profile";

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

export async function saveProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = formValues(formData, ["travelStyles"]);

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { name, ...profile } = parsed.data;
  if (name !== user.name) {
    await auth.api.updateUser({ body: { name }, headers: await headers() });
  }
  await upsertProfile(user.id, profile);

  redirect("/trips");
}
