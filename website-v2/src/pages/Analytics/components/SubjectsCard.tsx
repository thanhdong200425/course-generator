import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { SOFT_SPRING } from "@/lib/motion"
import type { TeacherDashboardSubject } from "@/types/dtos/teacher-dashboard.dto"

// Bar colors come from the chart tokens, by rank. The backend `color` hex is not used (no raw hex rule).
const BAR_CLASSES = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
const MAX_ROWS = 5

/** "By subject": a short ranked bar list. More than 5 subjects: the rest go into one "Other" row. */
export function SubjectsCard({ subjects }: { subjects: TeacherDashboardSubject[] }) {
  const { t } = useTranslation()
  const { reduced } = useMotionPreference()

  const sorted = [...subjects].sort((a, b) => b.count - a.count)
  const rows =
    sorted.length > MAX_ROWS
      ? [
          ...sorted.slice(0, MAX_ROWS - 1),
          {
            name: t("teacherAnalytics.v2.otherSubjects"),
            count: sorted.slice(MAX_ROWS - 1).reduce((sum, s) => sum + s.count, 0),
          },
        ]
      : sorted
  const total = rows.reduce((sum, s) => sum + s.count, 0)
  const max = Math.max(...rows.map((s) => s.count), 1)

  return (
    <section className="flex h-full flex-col gap-5 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-extrabold tracking-tight">{t("dashboard.subjects.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("teacherAnalytics.v2.subjectsSubtitle")}</p>
      </div>

      {rows.length === 0 ? (
        <p className="grid flex-1 place-items-center rounded-2xl bg-muted/60 px-6 py-10 text-center text-sm text-muted-foreground">
          {t("teacherAnalytics.v2.subjectsEmpty")}
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {rows.map((s, i) => (
            <li key={s.name} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-bold">{s.name}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {s.count} · {Math.round((s.count / total) * 100)}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                {/* The bar grows from the left when it scrolls into view, once. */}
                <motion.div
                  className={`h-full origin-left rounded-full ${BAR_CLASSES[i % BAR_CLASSES.length]}`}
                  style={{ width: `${(s.count / max) * 100}%` }}
                  initial={reduced ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ ...SOFT_SPRING, delay: i * 0.06 }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
