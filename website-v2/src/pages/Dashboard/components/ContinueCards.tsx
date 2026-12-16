import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ArrowRight, FileText } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common/StatusBadge"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { TeacherDashboardRecentExam } from "@/types/dtos/teacher-dashboard.dto"

const examPath = (exam: TeacherDashboardRecentExam) => (exam.status === "generating" ? "/generating" : `/exams/${exam.id}`)

/** "Continue": the 3 exams the teacher worked on last, as cards. */
export function ContinueCards({ exams }: { exams: TeacherDashboardRecentExam[] }) {
  const { t } = useTranslation()

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold tracking-tight">{t("dashboard.continue.title")}</h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/generated-exams">
            {t("dashboard.recentExams.viewAll")}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>

      {exams.length === 0 ? (
        <p className="rounded-xl bg-card px-6 py-8 text-center text-muted-foreground shadow-card dark:ring-1 dark:ring-border">
          {t("dashboard.noExams")}
        </p>
      ) : (
        <motion.ul variants={staggerList} initial="hidden" animate="visible" className="grid gap-4 md:grid-cols-3">
          {exams.map((exam) => (
            <motion.li key={exam.id} variants={fadeUpItem}>
              <Link
                to={examPath(exam)}
                className="flex h-full flex-col gap-3 rounded-xl bg-card p-5 shadow-card outline-none transition-[translate,box-shadow,scale] duration-300 ease-spring hover:-translate-y-1 hover:shadow-float focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:hover:translate-y-0 dark:ring-1 dark:ring-border"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-foreground">
                    <FileText className="size-5" aria-hidden />
                  </span>
                  <StatusBadge status={exam.status} />
                </span>
                <span className="line-clamp-2 min-h-[2.6em] leading-snug font-bold">{exam.title}</span>
                <span className="text-sm text-muted-foreground">
                  {/* "updated" is backend text (English only for now). */}
                  {t("dashboard.continue.meta", {
                    questions: t("dashboard.recentExams.questionsCount", { count: exam.questions }),
                    updated: exam.updated,
                  })}
                </span>
                {exam.status === "generating" && (
                  <span className="mt-auto block h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                    <span className="block h-full w-2/5 animate-indeterminate rounded-full bg-progress motion-reduce:animate-none" />
                  </span>
                )}
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </section>
  )
}
