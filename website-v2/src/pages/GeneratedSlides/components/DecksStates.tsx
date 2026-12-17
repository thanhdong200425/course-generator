import { useTranslation } from "react-i18next"
import { AlertCircle, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { LibraryView } from "@/components/library/use-library-view"

/** Loading placeholders in the chosen layout, so the page does not jump when data arrives. */
export function DecksSkeleton({ view }: { view: LibraryView }) {
  const { t } = useTranslation()

  if (view === "list") {
    return (
      <div
        role="status"
        aria-label={t("common.loading")}
        className="divide-y divide-border rounded-xl bg-card shadow-card dark:ring-1 dark:ring-border"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex min-h-[72px] items-center gap-4 px-5 py-3.5">
            <Skeleton className="size-11 rounded-2xl" />
            <Skeleton className="h-5 flex-1 rounded-full" />
            <Skeleton className="hidden h-5 w-24 rounded-full sm:block" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div role="status" aria-label={t("common.loading")} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card dark:ring-1 dark:ring-border">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-5 w-3/4 rounded-full" />
          <div className="flex gap-1.5">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-4 w-28 rounded-full" />
        </div>
      ))}
    </div>
  )
}

/** The deck list failed to load. */
export function DecksError({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  const { t } = useTranslation()
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-14 text-center shadow-card dark:ring-1 dark:ring-border"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-destructive-soft text-destructive">
        <AlertCircle className="size-6" aria-hidden />
      </span>
      <p className="text-lg font-extrabold tracking-tight">{t("generatedSlides.v2.loadFailedTitle")}</p>
      <p className="max-w-md text-muted-foreground">{t("generatedSlides.v2.loadFailedBody")}</p>
      <Button onClick={onRetry} disabled={retrying}>
        <RotateCw className={retrying ? "animate-spin" : undefined} aria-hidden />
        {t("slides.retry")}
      </Button>
    </div>
  )
}
