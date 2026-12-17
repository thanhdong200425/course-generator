import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Bell, Plus, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Grey blocks in the shape of the page: the attention strip, the filter track, and rows. */
export function NotificationsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-12 w-full max-w-md rounded-full" />
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-24 rounded-2xl" />
    </div>
  )
}

/** Shown when the activity feed fails to load. */
export function NotificationsLoadError({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-xl bg-destructive-soft px-6 py-10 text-center">
      <p className="font-semibold text-destructive">{t("notifications.loadError")}</p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        <RotateCw className={isRetrying ? "animate-spin" : undefined} aria-hidden />
        {t("notifications.v2.retry")}
      </Button>
    </div>
  )
}

/** No activity (for this filter). One action: create an exam in Upload Hub. */
export function ActivityEmptyState({ filterLabel }: { filterLabel?: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-14 text-center shadow-card dark:ring-1 dark:ring-border">
      <span className="grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <Bell className="size-7" aria-hidden />
      </span>
      <p className="text-lg font-extrabold tracking-tight">{t("notifications.empty.title")}</p>
      <p className="max-w-sm text-muted-foreground">
        {filterLabel ? t("notifications.empty.filtered", { filterLabel }) : t("notifications.empty.generic")}
      </p>
      <Button asChild className="mt-2">
        <Link to="/upload-hub">
          <Plus aria-hidden />
          {t("notifications.empty.createExam")}
        </Link>
      </Button>
    </div>
  )
}
