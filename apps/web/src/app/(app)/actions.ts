"use server";

import { profileSchema, toFieldErrors } from "@tripmate/shared";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { formValues, type ActionState } from "@/lib/action-state";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { getProfile, upsertProfile } from "@/server/profile";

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
  const isNew = !(await getProfile(user.id));
  if (name !== user.name) {
    await auth.api.updateUser({ body: { name }, headers: await headers() });
  }
  await upsertProfile(user.id, profile);

  // The profile page shows a confirmation (or a welcome for first-time setup).
  redirect(`/users/${user.id}?saved=${isNew ? "welcome" : "1"}`);
}
