import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ChevronRightIcon, FileText } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { SessionAnalyticsSummary } from "@/types/dtos/exam-analytics.dto"
import { formatScoreRange, subjectLabel } from "../score-utils"
import { ScorePill } from "./ScorePill"

// Desktop: 5 columns. Mobile: the exam on top, the 3 numbers below it in a soft box (no horizontal scroll).
const COLUMNS = "md:grid-cols-[minmax(0,1fr)_7rem_7rem_8rem_1.25rem]"

/** All exam sessions of the teacher. Each row opens `/analytics/:sessionId`. */
export function SessionsTable({ sessions }: { sessions: SessionAnalyticsSummary[] }) {
  const { t, i18n } = useTranslation()
  const columns = [
    t("teacherAnalytics.table.colSubmissions"),
    t("teacherAnalytics.table.colAvgScore"),
    t("teacherAnalytics.table.colRange"),
  ]

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-extrabold tracking-tight">{t("teacherAnalytics.table.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("teacherAnalytics.table.subtitle")}</p>
      </div>

      <div className="rounded-xl bg-card p-2 shadow-card dark:ring-1 dark:ring-border">
        {/* Column titles for sighted users. Screen readers get a label inside each cell instead. */}
        <div aria-hidden className={`hidden gap-4 px-3 pt-2 pb-1 text-xs font-bold text-muted-foreground md:grid ${COLUMNS}`}>
          <span>{t("teacherAnalytics.table.colExam")}</span>
          {columns.map((c) => (
            <span key={c}>{c}</span>
          ))}
          <span />
        </div>

        <motion.ul
          variants={staggerList}
          initial="hidden"
          animate="visible"
          aria-label={t("teacherAnalytics.table.ariaLabel")}
          className="flex flex-col gap-1"
        >
          {sessions.map((s) => (
            <motion.li key={s.sessionId} variants={fadeUpItem}>
              <Link
                to={`/analytics/${s.sessionId}`}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-2xl px-3 py-3 outline-none transition-[background-color,scale] duration-200 ease-spring hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:transition-none ${COLUMNS}`}
              >
                <span className="col-start-1 row-start-1 flex min-w-0 items-center gap-4">
                  <LibraryTile icon={FileText} />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate font-bold">{s.title}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {subjectLabel(s.subjectName, s.grade, t)} · {t("teacherAnalytics.table.questionCount", { count: s.questionCount })}
                    </span>
                  </span>
                </span>

                <dl className="col-span-2 row-start-2 grid grid-cols-3 gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 md:contents">
                  <div className="flex flex-col gap-1 md:block">
                    <dt className="text-xs text-muted-foreground md:sr-only">{columns[0]}</dt>
                    <dd className="tabular-nums">
                      <span className="font-bold">{s.submittedCount}</span>
                      <span className="text-muted-foreground"> / {s.startedCount}</span>
                    </dd>
                  </div>
                  <div className="flex flex-col items-start gap-1 md:block">
                    <dt className="text-xs text-muted-foreground md:sr-only">{columns[1]}</dt>
                    <dd>
                      <ScorePill score={s.avgScore} />
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 md:block">
                    <dt className="text-xs text-muted-foreground md:sr-only">{columns[2]}</dt>
                    <dd className="text-sm text-muted-foreground tabular-nums">
                      {formatScoreRange(s.minScore, s.maxScore, i18n.language)}
                    </dd>
                  </div>
                </dl>

                <ChevronRightIcon className="col-start-2 row-start-1 size-5 text-muted-foreground md:col-start-5" aria-hidden />
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
