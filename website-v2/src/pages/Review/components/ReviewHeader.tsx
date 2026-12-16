import { useTranslation } from "react-i18next"
import { useWatch, type Control } from "react-hook-form"
import { cn } from "@/lib/utils"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { DIFFICULTY_TONE, countDifficulties, type Difficulty } from "../review-utils"

interface Props {
  control: Control<ReviewFormValues>
  count: number
}

/** Page title, the number of questions, and the difficulty mix (updates while the teacher edits). */
export function ReviewHeader({ control, count }: Props) {
  const { t } = useTranslation()

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("review.v2.title")}</h1>
        <p className="text-muted-foreground">{t("review.v2.subtitle", { count })}</p>
      </div>
      <DifficultyMix control={control} />
    </header>
  )
}

/** Own component, so only these badges re-render on a key press (useWatch re-renders its caller). */
function DifficultyMix({ control }: { control: Control<ReviewFormValues> }) {
  const { t } = useTranslation()
  const questions = useWatch({ control, name: "questions" })
  const counts = countDifficulties(questions)
  const items: { level: Difficulty; value: number; label: string }[] = [
    { level: "Easy", value: counts.easy, label: t("difficulty.easy") },
    { level: "Medium", value: counts.medium, label: t("difficulty.medium") },
    { level: "Hard", value: counts.hard, label: t("difficulty.hard") },
  ]

  return (
    <ul className="flex flex-wrap gap-2" aria-label={t("review.v2.difficultyMix")}>
      {items.map((item) => (
        <li
          key={item.level}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold before:size-1.5 before:rounded-full before:bg-current",
            DIFFICULTY_TONE[item.level],
          )}
        >
          <span className="tabular-nums">{item.value}</span> {item.label}
        </li>
      ))}
    </ul>
  )
}
