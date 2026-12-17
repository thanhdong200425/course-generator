import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { CountUp } from "@/components/common/CountUp"
import { ScoreCountUp } from "@/pages/Analytics/components/ScoreCountUp"
import { TONE_TEXT, formatDuration, scoreTone } from "@/pages/Analytics/score-utils"

interface Props {
  submittedCount: number
  startedCount: number
  avg: number | null
  avgTimeSecs: number
  passRate: number
  completionPct: number
}

/** 4 small stats in one card: average score, average time, pass rate, submitted / started. */
export function SessionStats({ submittedCount, startedCount, avg, avgTimeSecs, passRate, completionPct }: Props) {
  const { t } = useTranslation()
  const hasResults = submittedCount > 0
  const none = <span className="text-muted-foreground">—</span>

  const items: { key: string; label: string; value: ReactNode; sub: string }[] = [
    {
      key: "avg",
      label: t("teacherAnalytics.stats.avgScore"),
      value:
        avg != null ? (
          <span className={TONE_TEXT[scoreTone(avg)]}>
            <ScoreCountUp value={avg} />
            <span className="text-sm font-bold text-muted-foreground">/10</span>
          </span>
        ) : (
          none
        ),
      sub:
        avg == null
          ? t("teacherAnalytics.stats.avgScoreSub")
          : avg >= 7
            ? t("teacherAnalytics.detail.stats.goodPerformance")
            : t("teacherAnalytics.detail.stats.needsAttention"),
    },
    {
      key: "time",
      label: t("teacherAnalytics.detail.stats.avgTime"),
      value: hasResults ? formatDuration(avgTimeSecs) : none,
      sub: t("teacherAnalytics.detail.stats.perAttempt"),
    },
    {
      key: "pass",
      label: t("teacherAnalytics.detail.stats.passRate"),
      value: hasResults ? (
        <span className={passRate >= 70 ? "text-success" : "text-warning"}>
          <CountUp value={passRate} />%
        </span>
      ) : (
        none
      ),
      sub: t("teacherAnalytics.detail.stats.passRateSub"),
    },
    {
      key: "submissions",
      label: t("teacherAnalytics.detail.stats.submissions"),
      value: (
        <span>
          <CountUp value={submittedCount} />
          <span className="text-base font-bold text-muted-foreground">/{startedCount}</span>
        </span>
      ),
      sub: t("teacherAnalytics.detail.stats.completion", { pct: completionPct }),
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border shadow-card md:grid-cols-4 dark:ring-1 dark:ring-border">
      {items.map((item) => (
        <div key={item.key} className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-sm font-semibold text-muted-foreground">{item.label}</dt>
          <dd className="text-2xl font-extrabold tracking-tight tabular-nums">{item.value}</dd>
          <dd className="text-xs text-muted-foreground">{item.sub}</dd>
        </div>
      ))}
    </dl>
  )
}
