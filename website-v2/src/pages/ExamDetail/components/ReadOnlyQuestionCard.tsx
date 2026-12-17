import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { NoSourceBadge, QuestionSourceButton } from "@/components/common/question-source"
import { Check, ChevronDown, Lightbulb } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { fadeUpItem } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { DIFFICULTY_TONE, OPTION_LETTERS, difficultyLabelKey } from "@/pages/Review/review-utils"
import type { Question } from "@/types/models/exam.model"
import { correctIndexOf, toFormDifficulty } from "../exam-detail-utils"

interface Props {
  question: Question
  /** Position of the question in the exam (1-based). It stays the same when the list is filtered or sorted. */
  number: number
}

/**
 * One saved question, read only: number, difficulty, text, the 4 options (the correct one in green),
 * and the explanation. The chevron folds the options away (like the old card).
 */
export function ReadOnlyQuestionCard({ question, number }: Props) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(true)
  const bodyId = useId()
  const difficulty = toFormDifficulty(question.difficulty)
  const correctIndex = correctIndexOf(question)
  const options = [question.optionA, question.optionB, question.optionC, question.optionD]

  return (
    <motion.li variants={fadeUpItem}>
      <article
        aria-label={t("review.v2.questionLabel", { number })}
        className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-card sm:p-6 dark:ring-1 dark:ring-border"
      >
        <header className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-sm font-extrabold text-accent-foreground tabular-nums" aria-hidden>
            {String(number).padStart(2, "0")}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
            <span
              className={cn(
                "inline-flex h-7 w-fit items-center gap-1.5 rounded-full px-3 text-xs font-bold before:size-1.5 before:rounded-full before:bg-current",
                DIFFICULTY_TONE[difficulty],
              )}
            >
              {t(difficultyLabelKey(difficulty))}
            </span>
            <p className="leading-relaxed font-bold">{question.name}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
            <NoSourceBadge sourceInfo={question.sourceInfo} />
            <QuestionSourceButton sourceInfo={question.sourceInfo} current={{ question: question.name, options }} />
            <Button
              variant="ghost"
              size="icon"
              aria-expanded={expanded}
              aria-controls={bodyId}
              aria-label={expanded ? t("questionEditor.collapse") : t("questionEditor.expand")}
              onClick={() => setExpanded((v) => !v)}
            >
              <ChevronDown className={cn("size-5 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")} aria-hidden />
            </Button>
          </div>
        </header>

        {expanded && (
          <div id={bodyId} className="flex flex-col gap-2 sm:pl-14">
            <ul className="flex flex-col gap-2" aria-label={t("review.v2.options")}>
              {options.map((text, i) => {
                const correct = i === correctIndex
                const letter = OPTION_LETTERS[i]
                return (
                  <li
                    key={letter}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-2xl px-2 py-1.5",
                      correct ? "border-2 border-success bg-success-soft" : "bg-muted/60 ring-1 ring-border/60",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full text-xs font-extrabold",
                        correct ? "bg-success text-background" : "bg-card text-muted-foreground ring-1 ring-border",
                      )}
                      aria-hidden
                    >
                      {letter}
                    </span>
                    <span className={cn("min-w-0 flex-1 text-sm", correct && "font-bold text-success")}>
                      <span className="sr-only">{letter}. </span>
                      {text}
                    </span>
                    {correct && (
                      <span className="flex shrink-0 items-center gap-1 pr-2 text-xs font-bold text-success">
                        <Check className="size-4" aria-hidden />
                        <span className="hidden sm:inline">{t("questionEditor.correct")}</span>
                        <span className="sr-only sm:hidden">{t("questionEditor.correctAnswer")}</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>

            {question.explanation && (
              <div className="mt-1 flex items-start gap-2.5 rounded-2xl bg-accent/60 px-4 py-3">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent-foreground" aria-hidden />
                <p className="text-sm leading-relaxed">
                  <span className="mr-2 text-xs font-bold text-accent-foreground">{t("questionEditor.explanation")}</span>
                  {question.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </article>
    </motion.li>
  )
}
