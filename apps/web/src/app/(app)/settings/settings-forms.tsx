"use client";

import { CircleCheck, Trash } from "lucide-react";
import { useActionState } from "react";
import { ActionButton } from "@/components/action-button";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { initialActionState } from "@/lib/action-state";
import { changePasswordAction, deleteAccountAction, unblockUserAction } from "../account-actions";

export function ChangePasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const field = (name: string) => ({ id: name, name, type: "password", "aria-invalid": !!errors[name], "aria-describedby": `${name}-message` });

  return (
    // Keyed by doneAt so the fields clear after a successful change.
    <form key={state.doneAt} action={formAction} className="flex flex-col gap-space-md" noValidate>
      <FormAlert message={state.error} />
      {state.ok && (
        <p role="status" className="flex items-center gap-space-sm rounded-xl bg-success/10 px-4 py-3 text-body-sm text-on-surface">
          <CircleCheck className="size-4 text-[#1f7a5a]" />
          Password changed. Other devices were signed out.
        </p>
      )}
      <FormField id="currentPassword" label="Current password" error={errors.currentPassword}>
        <Input {...field("currentPassword")} autoComplete="current-password" />
      </FormField>
      <div className="grid gap-space-md sm:grid-cols-2">
        <FormField id="password" label="New password" error={errors.password} hint="At least 8 characters">
          <Input {...field("password")} autoComplete="new-password" />
        </FormField>
        <FormField id="confirmPassword" label="Repeat new password" error={errors.confirmPassword}>
          <Input {...field("confirmPassword")} autoComplete="new-password" />
        </FormField>
      </div>
      <SubmitButton pendingLabel="Saving…" className="w-fit">
        Change password
      </SubmitButton>
    </form>
  );
}

export function UnblockButton({ userId }: { userId: string }) {
  return (
    <ActionButton variant="outline" size="sm" action={unblockUserAction.bind(null, userId)}>
      Unblock
    </ActionButton>
  );
}

export function DeleteAccountDialog({ needsPassword }: { needsPassword: boolean }) {
  const [state, formAction] = useActionState(deleteAccountAction, initialActionState);

  return (
    <Dialog
      trigger={
        <Button variant="destructive" className="w-fit">
          <Trash data-icon="inline-start" />
          Delete my account
        </Button>
      }
      title="Delete your account?"
      description="Trips you host are deleted for everyone on them. This can't be undone."
    >
      <form action={formAction} className="flex flex-col gap-space-md">
        <FormAlert message={state.error} />
        {needsPassword && (
          <FormField id="delete-password" label="Confirm with your password">
            <Input id="delete-password" name="password" type="password" autoComplete="current-password" required />
          </FormField>
        )}
        <SubmitButton variant="destructive" size="lg" pendingLabel="Deleting…">
          Permanently delete my account
        </SubmitButton>
      </form>
    </Dialog>
  );
}
