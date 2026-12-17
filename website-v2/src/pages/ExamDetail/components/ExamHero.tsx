import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { FileText } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { formatRelativeDate } from "@/helpers/date"
import type { DifficultyCounts } from "@/pages/Review/review-utils"
import { DifficultyBar } from "@/pages/GeneratedExams/components/DifficultyBar"

interface Props {
  /** The title: an <h1> in view mode, an input in edit mode. */
  title: ReactNode
  count: number
  createdAt: string
  counts: DifficultyCounts
  /** Buttons under the meta line (view mode only). */
  actions?: ReactNode
}

/** Top card of the exam: icon, title, question count, created date, difficulty mix, actions. */
export function ExamHero({ title, count, createdAt, counts, actions }: Props) {
  const { t } = useTranslation()
  const legend = [
    { key: "easy", dot: "bg-success", label: t("examDetail.easyCount", { count: counts.easy }) },
    { key: "medium", dot: "bg-warning", label: t("examDetail.mediumCount", { count: counts.medium }) },
    { key: "hard", dot: "bg-destructive", label: t("examDetail.hardCount", { count: counts.hard }) },
  ]

  return (
    <section className="grid gap-6 rounded-4xl bg-card p-6 shadow-card sm:p-8 md:grid-cols-[1fr_260px] md:items-center dark:ring-1 dark:ring-border">
      <div className="flex min-w-0 flex-col gap-3">
        <LibraryTile icon={FileText} />
        {title}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{t("examDetail.questionsCount", { count })}</span>
          <span aria-hidden>·</span>
          <span>{t("examDetail.createdAt", { date: formatRelativeDate(createdAt) })}</span>
        </p>
        {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
      </div>

      <div className="flex flex-col gap-3 rounded-3xl bg-muted/60 p-5">
        <p className="text-xs font-bold text-muted-foreground">{t("examDetail.difficultyMix")}</p>
        <DifficultyBar easy={counts.easy} medium={counts.medium} hard={counts.hard} total={count} className="h-2.5" />
        <ul className="flex flex-col gap-1.5 text-sm">
          {legend.map((item) => (
            <li key={item.key} className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${item.dot}`} aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
