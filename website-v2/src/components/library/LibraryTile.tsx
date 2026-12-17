import type { IconComponent } from "@/components/icons"
import { cn } from "@/lib/utils"

/**
 * The small icon tile at the start of a Library card or row.
 * Same look as the Dashboard "Tiếp tục làm" cards: soft blue tile, blue icon.
 */
export function LibraryTile({ icon: Icon, className }: { icon: IconComponent; className?: string }) {
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground", className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  )
}
