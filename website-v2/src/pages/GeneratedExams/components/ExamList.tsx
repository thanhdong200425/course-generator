import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { FileText } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { formatRelativeDate } from "@/helpers/date"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { ExamListItem } from "@/types/models/exam.model"
import { DifficultyBar } from "./DifficultyBar"

/** List layout: one rounded card that holds a row per exam. Each row is a link. */
export function ExamList({ exams }: { exams: ExamListItem[] }) {
  const { t } = useTranslation()

  return (
    <motion.ul
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-1 rounded-xl bg-card p-2 shadow-card dark:ring-1 dark:ring-border"
    >
      {exams.map((exam) => (
        <motion.li key={exam.id} variants={fadeUpItem}>
          <Link
            to={`/exams/${exam.id}`}
            className="flex items-center gap-4 rounded-2xl px-3 py-3 outline-none transition-[background-color,scale] duration-200 ease-spring hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:transition-none"
          >
            <LibraryTile icon={FileText} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-bold">{exam.title}</span>
              <span className="truncate text-sm text-muted-foreground">
                {exam.subjectName ?? t("generatedExams.v2.unknownSubject")}
                <span className="md:hidden"> · {t("generatedExams.questionCount", { count: exam.totalQuestions })}</span>
              </span>
            </span>
            <span className="hidden w-28 shrink-0 text-sm text-muted-foreground tabular-nums md:block">
              {t("generatedExams.questionCount", { count: exam.totalQuestions })}
            </span>
            <DifficultyBar
              easy={exam.difficultyEasy}
              medium={exam.difficultyMedium}
              hard={exam.difficultyHard}
              total={exam.totalQuestions}
              className="hidden w-32 shrink-0 sm:flex"
            />
            <span className="w-28 shrink-0 text-right text-xs text-muted-foreground">{formatRelativeDate(exam.updatedAt)}</span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  )
}
