import { Check, Plus } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// DESIGN.md "Chips & Filter Pills": a checkbox or radio styled as a selectable pill.
// Uses CSS :has(:checked) so it works without client JS inside a plain <form>.
type ChipInputProps = Omit<ComponentProps<"input">, "type" | "children"> & {
  type?: "checkbox" | "radio"
  children: ReactNode
  showIcon?: boolean
}

function ChipInput({ type = "checkbox", className, children, showIcon = type === "checkbox", ...props }: ChipInputProps) {
  return (
    <label
      className={cn(
        "group/chip inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 text-label-md font-medium text-on-surface-variant transition-colors select-none hover:bg-surface-container-low",
        "has-checked:border-primary has-checked:bg-surface-container-low has-checked:text-primary has-focus-visible:ring-3 has-focus-visible:ring-primary/20",
        className
      )}
    >
      <input type={type} className="sr-only" {...props} />
      {children}
      {showIcon && (
        <>
          <Plus className="size-3.5 opacity-60 group-has-checked/chip:hidden" />
          <Check className="hidden size-3.5 group-has-checked/chip:block" />
        </>
      )}
    </label>
  )
}

export { ChipInput }
