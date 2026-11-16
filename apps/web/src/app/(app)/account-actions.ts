"use server";

import { changePasswordSchema, REPORT_REASONS, toFieldErrors } from "@tripmate/shared";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { formValues, type ActionState } from "@/lib/action-state";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { forbidden } from "@/server/errors";
import { removeAvatar } from "@/server/journal";
import { runAction, runService } from "@/server/run-action";
import * as safety from "@/server/safety";

// --- Email & password --------------------------------------------------------------

export async function resendVerificationAction(): Promise<ActionState> {
  const user = await requireUser();
  await auth.api.sendVerificationEmail({ body: { email: user.email, callbackURL: "/trips" } });
  return { ok: true, doneAt: Date.now() };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = changePasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  try {
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.currentPassword, newPassword: parsed.data.password, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return error.body?.code === "INVALID_PASSWORD"
        ? { fieldErrors: { currentPassword: ["Current password is wrong"] } }
        : { error: error.body?.message ?? "Couldn't change the password." };
    }
    throw error;
  }
  return { ok: true, doneAt: Date.now() };
}

export async function deleteAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const password = String(formData.get("password") ?? "");
  try {
    // Accounts created with Google have no password; Better Auth then requires a fresh session.
    await auth.api.deleteUser({ body: password ? { password } : {}, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError) {
      return {
        error:
          error.body?.code === "INVALID_PASSWORD"
            ? "Wrong password."
            : (error.body?.message ?? "Couldn't delete the account. Log out and in again, then retry."),
      };
    }
    throw error;
  }
  redirect("/?deleted=1");
}

export async function removeAvatarAction() {
  const user = await requireUser();
  return runService(() => removeAvatar(user.id));
}

// --- Blocking & reporting ------------------------------------------------------------

export async function blockUserAction(targetUserId: string) {
  const user = await requireUser();
  return runService(() => safety.blockUser(user.id, targetUserId));
}

export async function unblockUserAction(targetUserId: string) {
  const user = await requireUser();
  return runService(() => safety.unblockUser(user.id, targetUserId));
}

const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS, { error: "Pick a reason" }),
  details: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : undefined), z.string().max(1000).optional()),
});

export async function reportAction(target: { userId: string; tripId?: string }, _prev: ActionState, formData: FormData) {
  return runAction(reportSchema, formValues(formData), (userId, data) =>
    safety.createReport(userId, { targetUserId: target.userId, targetTripId: target.tripId, ...data }),
  );
}

export async function resolveReportAction(reportId: string) {
  const user = await requireUser();
  return runService(async () => {
    if (!safety.isAdmin(user.email)) throw forbidden();
    await safety.resolveReport(reportId);
  });
}
