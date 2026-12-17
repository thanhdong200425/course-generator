import { Link, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { isAxiosError } from "axios"
import { ArrowLeft } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useSessionAnalyticsQuery } from "@/services/exam-analytics.service"
import { SessionDetailError, SessionDetailSkeleton } from "./components/SessionDetailStates"
import { SessionResults } from "./components/SessionResults"

/**
 * Results of one exam session (`/analytics/:sessionId`).
 * A real URL (not view state like the old app), so the browser back button returns to `/analytics`.
 */
export default function AnalyticsSession() {
  const { t } = useTranslation()
  const { sessionId = "" } = useParams<{ sessionId: string }>()
  const { data: session, isLoading, isError, error, refetch, isRefetching } = useSessionAnalyticsQuery(sessionId)
  const notFound = isError && isAxiosError(error) && error.response?.status === 404

  return (
    <div className="mx-auto flex max-w-[1160px] flex-col gap-7 pt-4">
      <Button variant="ghost" size="sm" asChild className="-ml-3 self-start">
        <Link to="/analytics">
          <ArrowLeft aria-hidden />
          {t("teacherAnalytics.detail.breadcrumb")}
        </Link>
      </Button>

      {isLoading ? (
        <SessionDetailSkeleton />
      ) : isError || !session ? (
        <SessionDetailError
          message={isError && !notFound ? (error?.message ?? t("teacherAnalytics.unknownError")) : null}
          onRetry={isError && !notFound ? () => refetch() : undefined}
          isRetrying={isRefetching}
        />
      ) : (
        <SessionResults session={session} />
      )}
    </div>
  )
}
