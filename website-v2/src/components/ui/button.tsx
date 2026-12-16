import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Style B "Playful rounded": pill shape, a darker bottom edge on solid buttons,
// and a spring press (scale + push down). Motion is off for prefers-reduced-motion.
const pressDown =
  "active:not-aria-[haspopup]:translate-y-[3px] motion-reduce:active:not-aria-[haspopup]:translate-y-0"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-bold whitespace-nowrap outline-none select-none transition-[translate,scale,box-shadow,background-color,color,filter] duration-200 ease-spring active:not-aria-[haspopup]:scale-95 motion-reduce:transition-none motion-reduce:active:not-aria-[haspopup]:scale-100 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: cn(
          "bg-primary text-primary-foreground shadow-[0_4px_0_var(--primary-edge)] hover:brightness-105 active:not-aria-[haspopup]:shadow-[0_1px_0_var(--primary-edge)]",
          pressDown,
        ),
        outline: cn(
          "border-2 border-input bg-card text-foreground shadow-[0_3px_0_var(--border)] hover:bg-muted active:not-aria-[haspopup]:shadow-none aria-expanded:bg-muted",
          pressDown,
        ),
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)] aria-expanded:bg-secondary",
        ghost:
          "text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive: cn(
          "bg-destructive text-destructive-foreground shadow-[0_4px_0_color-mix(in_oklch,var(--destructive),black_28%)] hover:brightness-105 focus-visible:ring-destructive/30 active:not-aria-[haspopup]:shadow-[0_1px_0_color-mix(in_oklch,var(--destructive),black_28%)]",
          pressDown,
        ),
        // For use on the colored hero card: a light button on the hero color.
        inverse: cn(
          "bg-hero-foreground text-hero shadow-[0_4px_0_rgb(0_0_0/0.18)] hover:brightness-95 active:not-aria-[haspopup]:shadow-[0_1px_0_rgb(0_0_0/0.18)]",
          pressDown,
        ),
        link: "rounded-md text-primary underline-offset-4 hover:underline active:not-aria-[haspopup]:scale-100",
      },
      size: {
        default:
          "h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-11",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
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
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
