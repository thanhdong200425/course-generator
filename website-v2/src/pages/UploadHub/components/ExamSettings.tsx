import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, Scale } from "@/components/icons"
import { Controller, useWatch, type UseFormReturn } from "react-hook-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  FOCUS_MAX,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  QUESTION_STEP,
  evenSplit,
  scaleSplit,
  type DifficultySplit,
  type UploadHubFormValues,
} from "../upload-hub.schemas"
import { CountSlider, NumberStepper, SettingBlock } from "./setting-fields"

const LEVELS = [
  { key: "easyCount", labelKey: "difficulty.easy", dot: "bg-success" },
  { key: "mediumCount", labelKey: "difficulty.medium", dot: "bg-warning" },
  { key: "hardCount", labelKey: "difficulty.hard", dot: "bg-destructive" },
] as const

/** Exam settings: number of questions, difficulty split, focus. */
export function ExamSettings({ form }: { form: UseFormReturn<UploadHubFormValues> }) {
  const { t } = useTranslation()
  const { control, setValue } = form
  const [numQuestions, easyCount, mediumCount, hardCount] = useWatch({
    control,
    name: ["numQuestions", "easyCount", "mediumCount", "hardCount"],
  })
  const counts = { easyCount, mediumCount, hardCount }
  const allocated = easyCount + mediumCount + hardCount
  const remaining = numQuestions - allocated

  const applySplit = (split: DifficultySplit) => {
    setValue("easyCount", split.easy)
    setValue("mediumCount", split.medium)
    setValue("hardCount", split.hard, { shouldValidate: true })
  }

  return (
    <div className="flex flex-col gap-8">
      <SettingBlock label={t("uploadHub.questionTypes")}>
        {/* Only multiple choice exists today. The value stays in the form for the schema. */}
        <Badge variant="secondary" className="h-8 px-3 text-sm">
          {t("uploadHub.optionMultiple")}
        </Badge>
      </SettingBlock>

      <CountSlider
        label={t("uploadHub.numQuestions")}
        value={numQuestions}
        min={MIN_QUESTIONS}
        max={MAX_QUESTIONS}
        step={QUESTION_STEP}
        onChange={(next) => {
          if (next === numQuestions) return
          setValue("numQuestions", next, { shouldValidate: true })
          // Keep the teacher's ratio for the new total, so the split stays valid.
          applySplit(scaleSplit({ easy: easyCount, medium: mediumCount, hard: hardCount }, next))
        }}
      />

      <SettingBlock
        label={t("uploadHub.difficultyDistribution")}
        aside={
          <Button type="button" variant="ghost" size="sm" onClick={() => applySplit(evenSplit(numQuestions))}>
            <Scale aria-hidden />
            {t("uploadHub.v2.split.even")}
          </Button>
        }
      >
        <ul className="flex flex-col gap-1 rounded-2xl bg-muted/60 p-2">
          {LEVELS.map(({ key, labelKey, dot }) => {
            const value = counts[key]
            const max = value + remaining
            return (
              <li key={key} className="flex items-center justify-between gap-3 rounded-xl px-3 py-1">
                <span className="flex items-center gap-2 font-bold">
                  <span className={cn("size-2.5 rounded-full", dot)} aria-hidden />
                  {t(labelKey)}
                </span>
                <NumberStepper label={t(labelKey)} value={value} max={max} onChange={(v) => setValue(key, v, { shouldValidate: true })} />
              </li>
            )
          })}
        </ul>
        <div aria-live="polite" className="min-h-6">
          <AnimatePresence mode="wait" initial={false}>
            {remaining === 0 ? (
              <motion.p
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={POP}
                className="flex items-center gap-1.5 text-sm font-bold text-success"
              >
                <CheckCircle2 className="size-4" aria-hidden />
                {t("uploadHub.v2.split.done", { count: numQuestions })}
              </motion.p>
            ) : (
              <motion.p key="left" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-bold text-warning">
                {t("uploadHub.v2.split.remaining", { count: remaining })}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </SettingBlock>

      <Controller
        control={control}
        name="focus"
        render={({ field }) => (
          <SettingBlock
            label={t("uploadHub.focusLabel")}
            aside={
              <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                {(field.value ?? "").length}/{FOCUS_MAX}
              </span>
            }
          >
            <Textarea
              {...field}
              value={field.value ?? ""}
              maxLength={FOCUS_MAX}
              rows={3}
              placeholder={t("uploadHub.focusPlaceholder")}
              aria-label={t("uploadHub.focusLabel")}
            />
          </SettingBlock>
        )}
      />
    </div>
  )
}
