import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft, FileQuestion, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading shape: the hero, the toolbar, and 3 question cards. */
export function ExamDetailSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-7" role="status" aria-label={t("common.loading")}>
      <div className="grid gap-6 rounded-4xl bg-card p-6 shadow-card sm:p-8 md:grid-cols-[1fr_260px] dark:ring-1 dark:ring-border">
        <div className="flex flex-col gap-3">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-8 w-3/4 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-full" />
          <div className="mt-2 flex gap-3">
            <Skeleton className="h-11 w-36 rounded-full" />
            <Skeleton className="h-11 w-28 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-36 rounded-3xl" />
      </div>
      <div className="flex justify-between gap-3">
        <Skeleton className="h-11 w-72 rounded-full" />
        <Skeleton className="h-11 w-44 rounded-full" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 rounded-2xl" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-5 w-3/4 rounded-full" />
          {[0, 1, 2, 3].map((j) => (
            <Skeleton key={j} className="h-11 w-full rounded-2xl" />
          ))}
        </div>
      ))}
    </div>
  )
}

interface ErrorProps {
  /** The error message, or null when the exam was not found. */
  message: string | null
  onRetry?: () => void
  isRetrying?: boolean
}

/** Load error or "not found", with a way back to the list. */
export function ExamDetailError({ message, onRetry, isRetrying }: ErrorProps) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <FileQuestion className="size-6" aria-hidden />
      </span>
      <p className="text-muted-foreground">{message ? t("examDetail.loadFailed", { error: message }) : t("examDetail.notFound")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            <RotateCw className={isRetrying ? "animate-spin" : undefined} aria-hidden />
            {t("examDetail.v2.retry")}
          </Button>
        )}
        <Button asChild>
          <Link to="/generated-exams">
            <ArrowLeft aria-hidden />
            {t("examDetail.backToExams")}
          </Link>
        </Button>
      </div>
    </div>
  )
}
