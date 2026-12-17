import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { FileQuestion, Upload } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { UploadHandoffState } from "@/types/models/upload-handoff.model"

/** Opens Upload Hub on the Slide tab, with no files. */
const NEW_DECK_STATE: UploadHandoffState = { files: [], mode: "slide" }

/** Shown while the job result loads (only when there is no draft in this tab). */
export function SlideReviewSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-5" role="status" aria-label={t("common.loading")}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-64 rounded-full" />
        <Skeleton className="h-5 w-48 rounded-full" />
      </div>
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex flex-1 flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card dark:ring-1 dark:ring-border">
              <Skeleton className="aspect-video w-24 rounded-lg sm:w-[132px]" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-24 rounded-full" />
                <Skeleton className="h-5 w-3/4 rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="hidden h-[480px] w-[400px] rounded-xl xl:block" />
      </div>
    </div>
  )
}

/** No draft and no finished job for this id (for example an old link, or the job failed). */
export function SlideReviewEmpty() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <FileQuestion className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-lg font-extrabold tracking-tight">{t("slideReview.emptyTitle")}</h1>
        <p className="text-muted-foreground">{t("slideReview.emptyBody")}</p>
      </div>
      <Button asChild>
        <Link to="/upload-hub" state={NEW_DECK_STATE}>
          <Upload aria-hidden />
          {t("slideReview.emptyAction")}
        </Link>
      </Button>
    </div>
  )
}
