import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft, FileQuestion, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading shape: the hero, 4 stats, the student list and the 2 side cards. */
export function SessionDetailSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-7" role="status" aria-label={t("common.loading")}>
      <div className="grid gap-6 rounded-4xl bg-card p-6 shadow-card sm:p-8 md:grid-cols-[1fr_260px] dark:ring-1 dark:ring-border">
        <div className="flex flex-col gap-3">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-8 w-3/4 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-full" />
        </div>
        <Skeleton className="h-36 rounded-3xl" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Skeleton className="h-96 rounded-xl" />
        <div className="flex flex-col gap-5">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

interface ErrorProps {
  /** The error message, or null when the session was not found. */
  message: string | null
  onRetry?: () => void
  isRetrying?: boolean
}

/** Load error or "not found", with a way back to the results list. */
export function SessionDetailError({ message, onRetry, isRetrying }: ErrorProps) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <FileQuestion className="size-6" aria-hidden />
      </span>
      <p className="text-muted-foreground">
        {message ? t("teacherAnalytics.detail.loadError", { message }) : t("teacherAnalytics.detail.notFound")}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            <RotateCw className={isRetrying ? "animate-spin" : undefined} aria-hidden />
            {t("teacherAnalytics.v2.retry")}
          </Button>
        )}
        <Button asChild>
          <Link to="/analytics">
            <ArrowLeft aria-hidden />
            {t("teacherAnalytics.v2.detail.backToResults")}
          </Link>
        </Button>
      </div>
    </div>
  )
}
