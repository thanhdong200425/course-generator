import { useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { SOFT_SPRING } from "@/lib/motion"
import type { QuestionAccuracy } from "@/types/dtos/exam-analytics.dto"
import { TONE_BAR, TONE_TEXT, scoreTone } from "@/pages/Analytics/score-utils"
import { ShowAllButton } from "./ShowAllButton"
import { buildQuestionNumbers } from "../session-utils"

const FIRST_VIEW = 5

/** Questions with the lowest correct rate first. 5 rows, the rest behind "Show all". */
export function HardestQuestions({ questionAccuracy, hasResults }: { questionAccuracy: QuestionAccuracy[]; hasResults: boolean }) {
  const { t } = useTranslation()
  const { reduced } = useMotionPreference()
  const [expanded, setExpanded] = useState(false)

  const numbers = buildQuestionNumbers(questionAccuracy)
  const sorted = [...questionAccuracy].sort((a, b) => a.correctRate - b.correctRate || a.orderIndex - b.orderIndex)
  const visible = expanded ? sorted : sorted.slice(0, FIRST_VIEW)

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-extrabold tracking-tight">{t("teacherAnalytics.hardest.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("teacherAnalytics.hardest.subtitle")}</p>
      </div>

      {/* Without a submission every rate is 0%, which says nothing. Show a hint instead. */}
      {!hasResults || sorted.length === 0 ? (
        <p className="rounded-2xl bg-muted/60 px-6 py-8 text-center text-sm text-muted-foreground">
          {t("teacherAnalytics.v2.detail.hardestEmpty")}
        </p>
      ) : (
        <>
          <ol className="flex flex-col gap-3">
            {visible.map(({ orderIndex, questionId, correctRate }, i) => {
              const n = numbers.get(questionId) ?? orderIndex
              const pct = Math.round(correctRate * 100)
              const tone = scoreTone(correctRate * 10)
              return (
                <li
                  key={orderIndex}
                  className="flex flex-col gap-1.5"
                  aria-label={t("teacherAnalytics.hardest.aria", { n, pct })}
                >
                  <div className="flex items-baseline justify-between gap-3 text-sm" aria-hidden>
                    <span className="font-bold">{t("teacherAnalytics.questionShort", { n })}</span>
                    <span className={`font-bold tabular-nums ${TONE_TEXT[tone]}`}>{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                    <motion.div
                      className={`h-full origin-left rounded-full ${TONE_BAR[tone]}`}
                      style={{ width: `${Math.max(pct, 2)}%` }}
                      initial={reduced ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ ...SOFT_SPRING, delay: Math.min(i, 5) * 0.06 }}
                    />
                  </div>
                </li>
              )
            })}
          </ol>
          {sorted.length > FIRST_VIEW && (
            <ShowAllButton expanded={expanded} total={sorted.length} onToggle={() => setExpanded((v) => !v)} />
          )}
        </>
      )}
    </section>
  )
}
