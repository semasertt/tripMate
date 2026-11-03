import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonClasses = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-label-md whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-on-primary hover:bg-primary-container",
        // DESIGN.md "Secondary / Subtle": soft sky surface, primary text
        subtle: "bg-surface-container-low text-primary hover:bg-surface-container",
        // DESIGN.md "Accent Action": coral, reserved for peer invitations (Join Trip, Send Buddy Request)
        accent: "bg-tertiary-container text-on-tertiary-container hover:bg-tertiary",
        outline:
          "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low aria-expanded:bg-surface-container-low",
        ghost:
          "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface aria-expanded:bg-surface-container-low",
        destructive:
          "bg-error-container text-on-error-container hover:bg-error/20 focus-visible:border-error/40 focus-visible:ring-error/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        sm: "h-8 gap-1.5 px-3.5 text-label-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-3.5",
        // 48px touch target for primary page actions
        lg: "h-12 gap-2 px-6 text-title-sm has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonClasses>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonClasses({ variant, size, className }))}
      {...props}
    />
  )
}

// Merged so variant classes win over the base ones (e.g. the outline border over border-transparent)
// when the classes are used directly on a <Link>.
function buttonVariants({ className, ...variants }: VariantProps<typeof buttonClasses> & { className?: string } = {}) {
  return cn(buttonClasses(variants), className)
}

export { Button, buttonVariants }
