"use client";

import { useActionState, useState } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

// useActionState for a form inside a dialog: closes the dialog after each successful submit.
export function useDialogAction(action: FormAction, onSuccess?: () => void) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: ActionState, formData: FormData) => {
    const next = await action(prev, formData);
    if (next.ok) {
      setOpen(false);
      onSuccess?.();
    }
    return next;
  }, initialActionState);

  // A reopened dialog starts clean even if the last attempt had errors.
  const shown = open ? state : initialActionState;
  return { open, setOpen, state: shown, formAction, pending };
}
