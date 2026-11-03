import type { ReactNode } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  error?: string[];
  hint?: string;
  optional?: boolean;
  children: ReactNode;
};

// Label + control + message. Give the control aria-invalid and aria-describedby={`${id}-message`}.
export function FormField({ id, label, error, hint, optional, children }: FormFieldProps) {
  const message = error?.[0] ?? hint;

  return (
    <div className="flex flex-col gap-space-sm">
      <label htmlFor={id} className="text-label-md text-on-surface">
        {label}
        {optional && <span className="font-normal text-secondary"> (optional)</span>}
      </label>
      {children}
      {message && (
        <p id={`${id}-message`} className={error ? "text-body-sm text-error" : "text-body-sm text-secondary"}>
          {message}
        </p>
      )}
    </div>
  );
}
