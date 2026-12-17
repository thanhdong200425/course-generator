import { useTranslation } from "react-i18next"
import { CountUp } from "@/components/common/CountUp"
import type { AnalyticsOverviewTotals } from "@/types/dtos/exam-analytics.dto"
import { TONE_TEXT, scoreTone } from "../score-utils"
import { ScoreCountUp } from "./ScoreCountUp"

/** The 3 numbers at the top of /analytics, in one quiet card (DESIGN.md: max 3 stats). */
export function OverviewStats({ totals }: { totals: AnalyticsOverviewTotals }) {
  const { t } = useTranslation()

  const items = [
    {
      key: "submissions",
      label: t("teacherAnalytics.stats.totalSubmissions"),
      value: <CountUp value={totals.submittedCount} />,
      sub: t("teacherAnalytics.stats.started", { count: totals.startedCount }),
    },
    {
      key: "avg",
      label: t("teacherAnalytics.stats.avgScore"),
      value:
        totals.avgScore != null ? (
          <span className={TONE_TEXT[scoreTone(totals.avgScore)]}>
            <ScoreCountUp value={totals.avgScore} />
            <span className="text-base font-bold text-muted-foreground">/10</span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
      sub: t("teacherAnalytics.stats.avgScoreSub"),
    },
    {
      key: "sessions",
      label: t("teacherAnalytics.stats.sessionsWithResults"),
      value: <CountUp value={totals.sessionCount} />,
      sub: t("teacherAnalytics.stats.publishedSessions"),
    },
  ]

  return (
    <dl className="grid divide-y divide-border rounded-xl bg-card shadow-card sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:ring-1 dark:ring-border">
      {items.map((item) => (
        <div key={item.key} className="flex flex-col gap-1 px-6 py-5">
          <dt className="text-sm font-semibold text-muted-foreground">{item.label}</dt>
          <dd className="text-3xl font-extrabold tracking-tight tabular-nums">{item.value}</dd>
          <dd className="text-xs text-muted-foreground">{item.sub}</dd>
        </div>
      ))}
    </dl>
  )
}
