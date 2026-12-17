import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { FileText, RotateCw } from "@/components/icons"
import { LibraryEmpty } from "@/components/library/LibraryEmpty"
import { Button } from "@/components/ui/button"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { useAnalyticsOverviewQuery } from "@/services/exam-analytics.service"
import { AnalyticsSkeleton } from "./components/AnalyticsSkeleton"
import { ChartsRow } from "./components/ChartsRow"
import { OverviewStats } from "./components/OverviewStats"
import { SessionsTable } from "./components/SessionsTable"

/**
 * Results (`/analytics`): 3 numbers, the activity and subject charts, and every exam session.
 * A session row opens `/analytics/:sessionId`.
 */
export default function Analytics() {
  const { t } = useTranslation()
  const { data, isLoading, isError, error, refetch, isRefetching } = useAnalyticsOverviewQuery()

  const renderContent = () => {
    if (isLoading) return <AnalyticsSkeleton />
    if (isError || !data) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
          <p className="text-muted-foreground">
            {isError
              ? t("teacherAnalytics.loadError", { message: error?.message ?? t("teacherAnalytics.unknownError") })
              : t("teacherAnalytics.noData")}
          </p>
          <Button variant="outline" onClick={() => refetch()} disabled={isRefetching}>
            <RotateCw className={isRefetching ? "animate-spin" : undefined} aria-hidden />
            {t("teacherAnalytics.v2.retry")}
          </Button>
        </div>
      )
    }
    if (data.sessions.length === 0) {
      return (
        <LibraryEmpty
          title={t("teacherAnalytics.v2.emptyTitle")}
          description={t("teacherAnalytics.v2.emptyDescription")}
          action={
            <Button asChild className="mt-2">
              <Link to="/generated-exams">
                <FileText aria-hidden />
                {t("teacherAnalytics.v2.goToExams")}
              </Link>
            </Button>
          }
        />
      )
    }
    return (
      <motion.div variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-7">
        <motion.div variants={fadeUpItem}>
          <OverviewStats totals={data.totals} />
        </motion.div>
        <motion.div variants={fadeUpItem}>
          <ChartsRow />
        </motion.div>
        <motion.div variants={fadeUpItem}>
          <SessionsTable sessions={data.sessions} />
        </motion.div>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto flex max-w-[1160px] flex-col gap-7 pt-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("teacherAnalytics.title")}</h1>
        <p className="text-muted-foreground">{t("teacherAnalytics.subtitle")}</p>
      </header>
      {renderContent()}
    </div>
  )
}
