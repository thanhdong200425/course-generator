import { useTranslation } from "react-i18next"
import { FileText } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { CountUp } from "@/components/common/CountUp"
import { Progress } from "@/components/ui/progress"
import type { SessionAnalyticsDetail } from "@/types/dtos/exam-analytics.dto"
import { subjectLabel } from "@/pages/Analytics/score-utils"

/** Top card of a session: subject, exam title, question count and invite code, and the completion rate. */
export function SessionHero({ session, completionPct }: { session: SessionAnalyticsDetail; completionPct: number }) {
  const { t } = useTranslation()

  return (
    <section className="grid gap-6 rounded-4xl bg-card p-6 shadow-card sm:p-8 md:grid-cols-[1fr_260px] md:items-center dark:ring-1 dark:ring-border">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center gap-3">
          <LibraryTile icon={FileText} />
          <span className="text-sm font-bold text-muted-foreground">{subjectLabel(session.subjectName, session.grade, t)}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-balance md:text-3xl">{session.title}</h1>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{t("teacherAnalytics.table.questionCount", { count: session.questionCount })}</span>
          <span aria-hidden>·</span>
          <span>{t("teacherAnalytics.v2.detail.inviteCode", { code: session.inviteCode })}</span>
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl bg-muted/60 p-5">
        <p className="text-xs font-bold text-muted-foreground">{t("teacherAnalytics.v2.detail.completion")}</p>
        <p className="text-4xl font-extrabold tracking-tight tabular-nums">
          <CountUp value={completionPct} />%
        </p>
        <Progress value={completionPct} aria-label={t("teacherAnalytics.v2.detail.completion")} className="h-2.5" />
        <p className="text-sm text-muted-foreground">
          {t("teacherAnalytics.v2.detail.submittedOfStarted", { submitted: session.submittedCount, started: session.startedCount })}
        </p>
      </div>
    </section>
  )
}
