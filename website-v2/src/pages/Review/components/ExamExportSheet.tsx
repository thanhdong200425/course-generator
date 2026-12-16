import type { Ref } from "react"
import { useTranslation } from "react-i18next"
import type { QuestionFormField } from "@/types/models/review-form.model"
import { cn } from "@/lib/utils"
import { OPTION_LETTERS, countDifficulties, difficultyLabelKey } from "../review-utils"

interface Props {
  ref?: Ref<HTMLDivElement>
  title: string
  questions: QuestionFormField[]
}

/**
 * Off-screen, read-only copy of the exam. It is only the source for the PDF export:
 * `exportExamCardsToPdf` takes a picture of the header and of each card with html2canvas.
 *
 * - Rendered only while a PDF export runs (not on every key press like the old page).
 * - Light colors only, on purpose: the PDF is printed on white paper, also in dark mode.
 *   So it uses fixed Tailwind palette names, not the theme tokens (tokens change in dark mode).
 * - No buttons and no entrance animation: the capture runs right after the first render.
 */
export function ExamExportSheet({ ref, title, questions }: Props) {
  const { t } = useTranslation()
  const counts = countDifficulties(questions)

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed top-0 -left-[9999px] flex w-[800px] flex-col gap-3 bg-white p-6 text-neutral-900">
      <section data-export-header className="rounded-xl border border-neutral-200 bg-white px-6 py-5">
        <h1 className="text-2xl leading-snug font-bold">{title}</h1>
        <div className="mt-3 flex flex-wrap gap-4 text-[13px] text-neutral-600">
          <span>{t("review.exportSheetCount", { count: questions.length })}</span>
          <span>
            <span className="font-semibold text-green-600">●</span> {t("difficulty.easy")}: {counts.easy}
          </span>
          <span>
            <span className="font-semibold text-amber-500">●</span> {t("difficulty.medium")}: {counts.medium}
          </span>
          <span>
            <span className="font-semibold text-red-600">●</span> {t("difficulty.hard")}: {counts.hard}
          </span>
        </div>
      </section>

      {questions.map((q, i) => (
        <div key={i} data-export-card className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs font-semibold text-neutral-600 tabular-nums">
              {i + 1}
            </div>
            <div className="min-w-0 flex-1">
              <span className="mb-2 inline-block rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                {t(difficultyLabelKey(q.difficulty))}
              </span>
              <p className="text-sm leading-snug font-medium">{q.text}</p>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 pl-[42px]">
            {q.options.map((opt, j) => {
              const correct = j === q.correctIndex
              return (
                <div
                  key={j}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-[13px]",
                    correct ? "border-green-300 bg-green-50 font-medium text-green-800" : "border-neutral-200 bg-neutral-50",
                  )}
                >
                  {OPTION_LETTERS[j]}. {opt.text}
                  {correct && " ✓"}
                </div>
              )
            })}
            {q.explanation && (
              <div className="mt-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-[13px] leading-relaxed text-blue-800">
                <span className="mr-2 text-[10px] tracking-wider uppercase opacity-70">{t("questionEditor.explanation")}</span>
                {q.explanation}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
