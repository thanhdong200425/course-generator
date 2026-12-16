import { useTranslation } from "react-i18next"
import { CountUp } from "@/components/common/CountUp"
import type { TeacherDashboardResponse } from "@/types/dtos/teacher-dashboard.dto"

/** 3 numbers in one quiet card (design rule: max 3 stats, none of them a second hero). */
export function InlineStats({ data }: { data: TeacherDashboardResponse }) {
  const { t } = useTranslation()
  // The backend sends English labels. "Total exams" is matched by label, with the first stat as fallback.
  const totalExams = Number((data.stats.find((s) => s.label === "Total exams") ?? data.stats[0])?.value ?? 0)
  const items = [
    { label: t("dashboard.stats.totalExams"), value: Number.isFinite(totalExams) ? totalExams : 0 },
    { label: t("dashboard.stats.pendingSessions"), value: data.hero.pendingReviewCount },
    { label: t("dashboard.activeStudents"), value: data.hero.activeStudentCount },
  ]

  return (
    <dl className="grid grid-cols-3 divide-x divide-border rounded-xl bg-card py-5 shadow-card dark:ring-1 dark:ring-border">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col-reverse items-center gap-0.5 px-3 text-center">
          <dt className="text-sm font-semibold text-muted-foreground">{item.label}</dt>
          <dd className="text-2xl font-extrabold tracking-tight tabular-nums">
            <CountUp value={item.value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
