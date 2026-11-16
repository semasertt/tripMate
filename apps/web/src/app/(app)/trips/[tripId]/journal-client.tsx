"use client";

import { Plus, Trash } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { useDialogAction } from "@/components/use-dialog-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { addMemoryAction, deleteMemoryAction, deletePhotoAction } from "../actions";

export function MemoryDialog({ tripId, defaultDate }: { tripId: string; defaultDate: string }) {
  const { open, setOpen, state, formAction } = useDialogAction(addMemoryAction.bind(null, tripId));
  const errors = state.fieldErrors ?? {};

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="subtle" size="sm">
          <Plus data-icon="inline-start" />
          Add Memory
        </Button>
      }
      title="Add a memory"
      description="A moment you want to remember. Everyone on the trip can see it, and you'll see it again on this day next year."
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <div className="grid gap-space-md sm:grid-cols-2">
          <FormField id="memoryDate" label="Date" error={errors.memoryDate}>
            <Input id="memoryDate" name="memoryDate" type="date" defaultValue={defaultDate} aria-invalid={!!errors.memoryDate} />
          </FormField>
          <FormField id="place" label="Place" optional error={errors.place}>
            <Input id="place" name="place" placeholder="Mauerpark" />
          </FormField>
        </div>
        <FormField id="body" label="What happened?" error={errors.body}>
          <Textarea
            id="body"
            name="body"
            rows={4}
            maxLength={1000}
            autoFocus
            placeholder="Found the best vintage jacket for €5 and sang karaoke in front of 500 strangers."
            aria-invalid={!!errors.body}
          />
        </FormField>
        <SubmitButton size="lg" pendingLabel="Saving…">
          Save memory
        </SubmitButton>
      </form>
    </Dialog>
  );
}

export function DeleteMemoryButton({ tripId, memoryId }: { tripId: string; memoryId: string }) {
  return (
    <ActionButton
      variant="ghost"
      size="icon-sm"
      aria-label="Delete memory"
      confirm="Delete this memory and its photos?"
      action={deleteMemoryAction.bind(null, tripId, memoryId)}
    >
      <Trash />
    </ActionButton>
  );
}

export function DeletePhotoButton({ tripId, photoId }: { tripId: string; photoId: string }) {
  return (
    <ActionButton
      variant="ghost"
      size="icon-sm"
      aria-label="Delete photo"
      confirm="Delete this photo?"
      action={deletePhotoAction.bind(null, tripId, photoId)}
      className="absolute top-1.5 right-1.5 bg-surface-container-lowest/90 opacity-100 md:opacity-0 md:group-hover:opacity-100"
    >
      <Trash />
    </ActionButton>
  );
}
