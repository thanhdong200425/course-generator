import { useTranslation } from "react-i18next"
import { RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useTeacherDashboardQuery } from "@/services/teacher-dashboard.service"
import { ActivityCard } from "./ActivityCard"
import { SubjectsCard } from "./SubjectsCard"

const GRID = "grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"

/**
 * The activity chart and the subject list, side by side on wide screens.
 * They use the dashboard API, so they load (and fail) apart from the rest of the page.
 */
export function ChartsRow() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch, isRefetching } = useTeacherDashboardQuery()

  if (isLoading) {
    return (
      <div className={GRID} role="status" aria-label={t("common.loading")}>
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-10 text-center shadow-card dark:ring-1 dark:ring-border">
        <p className="text-muted-foreground">{t("teacherAnalytics.v2.chartsError")}</p>
        <Button variant="outline" onClick={() => refetch()} disabled={isRefetching}>
          <RotateCw className={isRefetching ? "animate-spin" : undefined} aria-hidden />
          {t("teacherAnalytics.v2.retry")}
        </Button>
      </div>
    )
  }

  return (
    <div className={GRID}>
      <ActivityCard activity={data.activity} />
      <SubjectsCard subjects={data.subjects} />
    </div>
  )
}
