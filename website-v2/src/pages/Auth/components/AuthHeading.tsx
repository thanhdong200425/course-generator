import type { ReactNode } from "react"

/** Page title + one line under it. */
export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      {children && <p className="mt-2 text-base text-muted-foreground">{children}</p>}
    </div>
  )
}
