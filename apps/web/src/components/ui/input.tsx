import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// DESIGN.md "Form Inputs": white field, 1.5px soft border, 12px radius, glowing focus ring.
const fieldClasses =
  "w-full rounded-xl border-[1.5px] border-outline-variant bg-surface-container-lowest px-4 text-body-md text-on-surface transition-[border-color,box-shadow] outline-none placeholder:text-outline focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 disabled:opacity-50 aria-invalid:border-error aria-invalid:focus-visible:ring-error/15"

function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn(fieldClasses, "h-12", className)} {...props} />
}

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClasses, "min-h-28 resize-y py-3", className)}
      {...props}
    />
  )
}

export { Input, Textarea }
