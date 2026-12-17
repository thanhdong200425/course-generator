import type { ReactNode } from "react"

/** Empty or "no match" message for a Library page, in a soft card. */
export function LibraryEmpty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-14 text-center shadow-card dark:ring-1 dark:ring-border">
      <p className="text-lg font-extrabold tracking-tight">{title}</p>
      {description && <p className="max-w-md text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}
