import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { FileQuestion, Upload } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Shown while the job result loads (only when there is no draft in this tab). */
export function ReviewSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-5" role="status" aria-label={t("common.loading")}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-64 rounded-full" />
        <Skeleton className="h-5 w-40 rounded-full" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
          <div className="flex items-center gap-2">
            <Skeleton className="size-11 rounded-2xl" />
            <Skeleton className="ml-auto h-11 w-28 rounded-full" />
          </div>
          <Skeleton className="h-6 w-3/4 rounded-full" />
          {[0, 1, 2, 3].map((j) => (
            <Skeleton key={j} className="h-11 w-full rounded-2xl" />
          ))}
        </div>
      ))}
    </div>
  )
}

/** No draft and no finished job for this id (for example an old link, or the job failed). */
export function ReviewEmpty() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <FileQuestion className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-lg font-extrabold tracking-tight">{t("review.v2.emptyTitle")}</h1>
        <p className="text-muted-foreground">{t("review.v2.emptyBody")}</p>
      </div>
      <Button asChild>
        <Link to="/upload-hub">
          <Upload aria-hidden />
          {t("review.v2.emptyAction")}
        </Link>
      </Button>
    </div>
  )
}
