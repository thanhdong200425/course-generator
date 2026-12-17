import { useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ChevronRightIcon } from "@/components/icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatRelativeDate } from "@/helpers/date"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { SessionSubmissionAnalytics } from "@/types/dtos/exam-analytics.dto"
import { ScorePill } from "@/pages/Analytics/components/ScorePill"
import { formatDuration } from "@/pages/Analytics/score-utils"
import { initialsOf } from "../session-utils"
import { ShowAllButton } from "./ShowAllButton"

const FIRST_VIEW = 5

interface Props {
  /** Already sorted: best score first, "in progress" last. */
  submissions: SessionSubmissionAnalytics[]
  onSelect: (submission: SessionSubmissionAnalytics) => void
}

/** Students of the session with their score. A submitted row opens the answer breakdown. */
export function StudentList({ submissions, onSelect }: Props) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? submissions : submissions.slice(0, FIRST_VIEW)

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-extrabold tracking-tight">{t("teacherAnalytics.detail.submissions.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("teacherAnalytics.detail.submissions.subtitle")}</p>
      </div>

      {submissions.length === 0 ? (
        <p className="rounded-2xl bg-muted/60 px-6 py-10 text-center text-sm text-muted-foreground">
          {t("teacherAnalytics.detail.submissions.empty")}
        </p>
      ) : (
        <>
          <motion.ul variants={staggerList} initial="hidden" animate="visible" className="-mx-3 flex flex-col gap-1">
            {visible.map((s) => {
              const done = s.submittedAt != null
              const content = (
                <>
                  <Avatar size="lg">
                    <AvatarFallback className="bg-accent font-bold text-accent-foreground">{initialsOf(s.studentName)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate font-bold">{s.studentName}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {done ? formatRelativeDate(s.submittedAt as string) : t("teacherAnalytics.detail.submissions.inProgress")}
                      {" · "}
                      <span className="tabular-nums">{formatDuration(s.timeSecs)}</span>
                    </span>
                  </span>
                  {done ? (
                    <>
                      {s.totalCorrect != null && (
                        <span className="hidden text-sm text-muted-foreground tabular-nums sm:inline">
                          {t("teacherAnalytics.breakdown.correctCount", { correct: s.totalCorrect, total: s.totalQuestions })}
                        </span>
                      )}
                      <ScorePill score={s.score} />
                      <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    </>
                  ) : (
                    <Badge variant="pending">{t("teacherAnalytics.detail.submissions.inProgress")}</Badge>
                  )}
                </>
              )
              return (
                <motion.li key={s.id} variants={fadeUpItem}>
                  {done ? (
                    <button
                      type="button"
                      onClick={() => onSelect(s)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-none transition-[background-color,scale] duration-200 ease-spring hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:transition-none"
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 px-3 py-2.5 opacity-70">{content}</div>
                  )}
                </motion.li>
              )
            })}
          </motion.ul>
          {submissions.length > FIRST_VIEW && (
            <ShowAllButton expanded={expanded} total={submissions.length} onToggle={() => setExpanded((v) => !v)} />
          )}
        </>
      )}
    </section>
  )
}
