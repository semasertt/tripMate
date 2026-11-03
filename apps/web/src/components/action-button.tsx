"use client";

import { useTransition, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-state";

// Runs a bound Server Action on click (toggle, delete, accept…), with an optional confirm step.
export function ActionButton({
  action,
  confirm,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "onClick" | "action"> & {
  action: () => Promise<ActionState | void>;
  confirm?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      disabled={pending || props.disabled}
      aria-busy={pending}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        startTransition(async () => {
          const result = await action();
          if (result?.error) window.alert(result.error);
        });
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
