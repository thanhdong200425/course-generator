import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { FileText } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { formatRelativeDate } from "@/helpers/date"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { ExamListItem } from "@/types/models/exam.model"
import { DifficultyBar } from "./DifficultyBar"

/** Grid layout: one rounded card per exam (same look as the Dashboard "Continue" cards). */
export function ExamGrid({ exams }: { exams: ExamListItem[] }) {
  const { t } = useTranslation()

  return (
    <motion.ul variants={staggerList} initial="hidden" animate="visible" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {exams.map((exam) => (
        <motion.li key={exam.id} variants={fadeUpItem}>
          <Link
            to={`/exams/${exam.id}`}
            className="flex h-full flex-col gap-3 rounded-xl bg-card p-5 shadow-card outline-none transition-[translate,box-shadow,scale] duration-300 ease-spring hover:-translate-y-1 hover:shadow-float focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:hover:translate-y-0 dark:ring-1 dark:ring-border"
          >
            <LibraryTile icon={FileText} />
            <span className="line-clamp-2 min-h-[2.6em] leading-snug font-bold">{exam.title}</span>
            <span className="flex flex-wrap gap-1.5">
              <span className="inline-flex h-7 max-w-full items-center truncate rounded-full bg-muted px-3 text-xs font-bold text-muted-foreground">
                {exam.subjectName ?? t("generatedExams.v2.unknownSubject")}
              </span>
              <span className="inline-flex h-7 items-center rounded-full bg-muted px-3 text-xs font-bold text-muted-foreground">
                {t("generatedExams.questionCount", { count: exam.totalQuestions })}
              </span>
            </span>
            <span className="mt-auto flex items-center gap-3 pt-1">
              <DifficultyBar
                easy={exam.difficultyEasy}
                medium={exam.difficultyMedium}
                hard={exam.difficultyHard}
                total={exam.totalQuestions}
                className="flex-1"
              />
              <span className="shrink-0 text-xs text-muted-foreground">{formatRelativeDate(exam.updatedAt)}</span>
            </span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  )
}
