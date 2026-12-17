import { useId, type ReactNode } from "react"
import type { IconComponent } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { cn } from "@/lib/utils"

interface Props {
  icon: IconComponent
  title: string
  description?: string
  /** Shown on the right of the title, for example a status badge. */
  aside?: ReactNode
  children: ReactNode
  className?: string
}

/** A rounded card with an icon tile, a title and a short description. Used by Settings and Profile. */
export function SectionCard({ icon, title, description, aside, children, className }: Props) {
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-6 rounded-xl bg-card p-5 shadow-card sm:p-7 dark:ring-1 dark:ring-border", className)}
    >
      <header className="flex items-start gap-4">
        <LibraryTile icon={icon} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id={headingId} className="text-lg font-extrabold tracking-tight">
            {title}
          </h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
