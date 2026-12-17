import { useTranslation } from "react-i18next"
import { RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Grey blocks in the shape of the Profile page while the user loads. */
export function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-7" aria-hidden>
      <Skeleton className="h-36 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  )
}

/** Shown when GET /auth/me fails. */
export function ProfileLoadError({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
      <p className="text-muted-foreground">{t("profile.v2.loadError")}</p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        <RotateCw className={isRetrying ? "animate-spin" : undefined} aria-hidden />
        {t("profile.v2.retry")}
      </Button>
    </div>
  )
}
