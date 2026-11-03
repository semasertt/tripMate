import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// DESIGN.md "Chips": pill-shaped status tags and metadata badges.
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-label-sm whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        neutral: "bg-surface-container-low text-on-surface-variant",
        primary: "bg-primary-fixed text-on-primary-fixed-variant",
        accent: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
        success: "bg-success/12 text-[#1f7a5a]",
        solid: "bg-primary text-on-primary",
        overlay: "bg-surface-container-lowest/90 text-on-surface backdrop-blur",
        dark: "bg-on-surface/70 text-white backdrop-blur",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
)

function Badge({ className, variant, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
