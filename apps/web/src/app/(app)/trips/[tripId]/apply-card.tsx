"use client";

import { Lock, Send } from "lucide-react";
import Link from "next/link";
import type { ApplicationStatus } from "@tripmate/shared";
import { ActionButton } from "@/components/action-button";
import { AvatarStack } from "@/components/avatar";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { ProgressBar } from "@/components/progress-bar";
import { SubmitButton } from "@/components/submit-button";
import { useDialogAction } from "@/components/use-dialog-action";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { firstName } from "@/lib/format";
import { applyAction, withdrawApplicationAction } from "../actions";

type ApplyCardProps = {
  tripId: string;
  hostName: string;
  open: boolean; // trip still accepting applications
  spotsTotal: number | null;
  confirmedNames: string[];
  application: { status: ApplicationStatus } | null;
  needsProfile: boolean;
};

// Design: "Application Status" card on the trip details page.
export function ApplyCard({ tripId, hostName, open, spotsTotal, confirmedNames, application, needsProfile }: ApplyCardProps) {
  const taken = confirmedNames.length;
  const spotsLeft = spotsTotal ? Math.max(0, spotsTotal - taken) : null;
  const full = spotsLeft === 0;

  return (
    <section className="flex flex-col gap-space-md rounded-3xl border-t-4 border-primary bg-surface-container-lowest p-space-lg shadow-level-2">
      <div className="flex items-center justify-between">
        <h2 className="text-label-md text-on-surface">Application Status</h2>
        {spotsTotal && (
          <span className="text-label-sm text-primary">
            {spotsLeft} of {spotsTotal} spots open
          </span>
        )}
      </div>
      {spotsTotal && <ProgressBar value={taken} max={spotsTotal} />}
      {taken > 0 && (
        <p className="flex items-center gap-space-sm text-body-sm text-secondary">
          <AvatarStack names={confirmedNames} />
          {confirmedNames.map(firstName).join(" & ")} confirmed
        </p>
      )}

      <Status
        tripId={tripId}
        hostName={hostName}
        status={application?.status ?? null}
        canApply={open && !full}
        closedReason={!open ? "This trip is no longer taking applications." : full ? "All spots are taken." : null}
        needsProfile={needsProfile}
      />

      <p className="flex items-start gap-space-sm rounded-xl bg-surface-container-low px-3 py-2.5 text-label-sm font-normal text-on-surface-variant">
        <Lock className="mt-0.5 size-3.5 shrink-0 text-tertiary" />
        <span>
          <strong className="font-semibold text-on-surface">Private &amp; secure:</strong> your contact info (WhatsApp /
          Instagram) is never shown publicly. It&apos;s only shared once {firstName(hostName)} accepts you.
        </span>
      </p>
    </section>
  );
}

function Status({
  tripId,
  hostName,
  status,
  canApply,
  closedReason,
  needsProfile,
}: {
  tripId: string;
  hostName: string;
  status: ApplicationStatus | null;
  canApply: boolean;
  closedReason: string | null;
  needsProfile: boolean;
}) {
  if (status === "pending") {
    return (
      <div className="flex flex-col gap-space-sm">
        <Badge variant="primary" className="px-3 py-1">
          Request sent — waiting for {firstName(hostName)}
        </Badge>
        <ActionButton
          variant="ghost"
          action={withdrawApplicationAction.bind(null, tripId)}
          confirm="Withdraw your request to join this trip?"
        >
          Withdraw request
        </ActionButton>
      </div>
    );
  }
  if (status === "rejected") {
    return <p className="text-body-sm text-secondary">{firstName(hostName)} has declined your request for this trip.</p>;
  }
  if (closedReason && !canApply) {
    return <p className="text-body-sm text-secondary">{closedReason}</p>;
  }
  if (needsProfile) {
    return (
      <Link href="/profile/edit" className={buttonVariants({ size: "lg" })}>
        Complete your profile to apply
      </Link>
    );
  }
  return <ApplyDialog tripId={tripId} hostName={hostName} reapply={status === "withdrawn"} />;
}

function ApplyDialog({ tripId, hostName, reapply }: { tripId: string; hostName: string; reapply: boolean }) {
  const { open, setOpen, state, formAction } = useDialogAction(applyAction.bind(null, tripId));
  const errors = state.fieldErrors ?? {};

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="lg" variant="default" className="w-full">
          <Send data-icon="inline-start" />
          {reapply ? "Request to join again" : "Request to Join Adventure"}
        </Button>
      }
      title={`Join ${firstName(hostName)}'s trip`}
      description={`Tell ${firstName(hostName)} a bit about yourself and why you'd be a good travel buddy. They'll see your profile too.`}
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <FormField id="message" label="Your note" error={errors.message} hint="10–500 characters">
          <Textarea
            id="message"
            name="message"
            rows={5}
            maxLength={500}
            autoFocus
            aria-invalid={!!errors.message}
            aria-describedby="message-message"
            placeholder="Hi! I'm on Erasmus in Poznań too and love budget trips and museums. I'm flexible with dates…"
            defaultValue={typeof state.values?.message === "string" ? state.values.message : ""}
          />
        </FormField>
        <p className="text-body-sm text-secondary">
          If {firstName(hostName)} accepts, you&apos;ll both see each other&apos;s Instagram / WhatsApp from your profiles.
        </p>
        <SubmitButton size="lg" pendingLabel="Sending…">
          Send request
        </SubmitButton>
      </form>
    </Dialog>
  );
}

