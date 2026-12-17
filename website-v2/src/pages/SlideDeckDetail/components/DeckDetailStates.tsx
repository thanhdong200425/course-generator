import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AlertCircle, ArrowLeft, FileQuestion, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Shown while the deck loads. */
export function DeckDetailSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-7" role="status" aria-label={t("common.loading")}>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-2/3 rounded-full" />
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-2xl" />
            <Skeleton className="h-6 w-1/2 rounded-full" />
          </div>
          {[0, 1, 2].map((j) => (
            <Skeleton key={j} className="ml-12 h-4 w-3/4 rounded-full" />
          ))}
        </div>
      ))}
    </div>
  )
}

interface ErrorProps {
  notFound: boolean
  onRetry: () => void
  retrying: boolean
}

/** Load error (with "Thử lại") or "deck not found" (404 / no access, with a link back to the list). */
export function DeckDetailError({ notFound, onRetry, retrying }: ErrorProps) {
  const { t } = useTranslation()
  const Icon = notFound ? FileQuestion : AlertCircle

  return (
    <div
      role={notFound ? undefined : "alert"}
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border"
    >
      <span
        className={
          notFound
            ? "grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground"
            : "grid size-12 place-items-center rounded-2xl bg-destructive-soft text-destructive"
        }
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-lg font-extrabold tracking-tight">
          {notFound ? t("slideDeckDetail.v2.notFoundTitle") : t("slideDeckDetail.v2.loadFailedTitle")}
        </h1>
        <p className="text-muted-foreground">{notFound ? t("slideDeckDetail.v2.notFoundBody") : t("slideDeckDetail.v2.loadFailedBody")}</p>
      </div>
      {notFound ? (
        <Button asChild>
          <Link to="/generated-slides">
            <ArrowLeft aria-hidden />
            {t("slideDeckDetail.backToDecks")}
          </Link>
        </Button>
      ) : (
        <Button onClick={onRetry} disabled={retrying}>
          <RotateCw className={retrying ? "animate-spin" : undefined} aria-hidden />
          {t("slides.retry")}
        </Button>
      )}
    </div>
  )
}
