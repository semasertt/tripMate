"use client";

import { useEffect, useRef } from "react";
import type { ActionState } from "@/lib/action-state";

// After a failed submit, scroll to and focus the first invalid field so the error isn't
// missed when it's above the fold. Returns a ref for the <form>.
export function useFocusFirstError(state: ActionState) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.fieldErrors && !state.error) return;
    const form = formRef.current;
    const target = form?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? form?.querySelector<HTMLElement>('[role="alert"]');
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    target?.focus({ preventScroll: true });
  }, [state]);

  return formRef;
}
