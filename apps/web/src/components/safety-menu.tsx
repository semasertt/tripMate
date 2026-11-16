"use client";

import { CircleCheck, Flag, ShieldOff, UserX } from "lucide-react";
import { useState } from "react";
import { REPORT_REASON_LABELS, REPORT_REASONS } from "@tripmate/shared";
import {
  blockUserAction,
  reportAction,
  unblockUserAction,
} from "@/app/(app)/account-actions";
import { ActionButton } from "@/components/action-button";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { useDialogAction } from "@/components/use-dialog-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";

// Report dialog for a person (and optionally the trip it's about).
export function ReportDialog({
  userId,
  tripId,
  name,
  label = "Report",
}: {
  userId: string;
  tripId?: string;
  name: string;
  label?: string;
}) {
  const [sent, setSent] = useState(false);
  const { open, setOpen, state, formAction } = useDialogAction(
    reportAction.bind(null, { userId, tripId }),
    () => setSent(true),
  );
  const errors = state.fieldErrors ?? {};

  if (sent) {
    return (
      <span
        role="status"
        className="flex items-center gap-1 text-label-sm text-[#1f7a5a]"
      >
        <CircleCheck className="size-4" />
        Report sent — thank you
      </span>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" size="sm" className="text-on-surface-variant">
          <Flag data-icon="inline-start" />
          {label}
        </Button>
      }
      title={tripId ? "Report this trip" : `Report ${name}`}
      description="Reports are confidential — they won't know it was you. We review every report."
    >
      <form
        action={formAction}
        className="flex flex-col gap-space-md"
        noValidate
      >
        <FormAlert message={state.error} />
        <fieldset className="flex flex-col gap-space-sm">
          <legend className="mb-space-sm text-label-md text-on-surface">
            What&apos;s wrong?
          </legend>
          {REPORT_REASONS.map((r) => (
            <label
              key={r}
              className="flex cursor-pointer items-center gap-space-sm rounded-xl border border-outline-variant px-3 py-2.5 text-body-sm has-checked:border-primary has-checked:bg-surface-container-low"
            >
              <input
                type="radio"
                name="reason"
                value={r}
                className="accent-primary"
              />
              {REPORT_REASON_LABELS[r]}
            </label>
          ))}
          {errors.reason && (
            <p className="text-body-sm text-error">{errors.reason[0]}</p>
          )}
        </fieldset>
        <FormField
          id="details"
          label="Details"
          optional
          hint="What happened? Anything that helps us review it."
        >
          <Textarea id="details" name="details" rows={3} maxLength={1000} />
        </FormField>
        <SubmitButton size="lg" pendingLabel="Sending…">
          Send report
        </SubmitButton>
      </form>
    </Dialog>
  );
}

export function BlockButton({
  userId,
  name,
  blocked,
}: {
  userId: string;
  name: string;
  blocked: boolean;
}) {
  return blocked ? (
    <ActionButton
      variant="outline"
      size="sm"
      action={unblockUserAction.bind(null, userId)}
    >
      <ShieldOff data-icon="inline-start" />
      Unblock
    </ActionButton>
  ) : (
    <ActionButton
      variant="ghost"
      size="sm"
      className="text-error"
      action={blockUserAction.bind(null, userId)}
      confirm={`Block ${name}? You won't see each other's trips or profiles, and their pending requests to your trips will be declined.`}
    >
      <UserX data-icon="inline-start" />
      Block
    </ActionButton>
  );
}
