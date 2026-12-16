import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { UseFormRegister } from "react-hook-form"
import { Check, GripVertical } from "@/components/icons"
import { POP, SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { OPTION_LETTERS } from "../review-utils"

interface Props {
  /** dnd-kit id of this option (the RHF field id). */
  id: string
  /** RHF id of the question. Makes the green frame's layoutId unique per question. */
  questionFieldId: string
  questionIndex: number
  optionIndex: number
  isCorrect: boolean
  register: UseFormRegister<ReviewFormValues>
  onMarkCorrect: () => void
}

/**
 * One answer option: drag handle, letter (click = mark as correct), text input.
 * The green frame is one shared element per question (`layoutId`), so it slides from the old
 * correct option to the new one (DESIGN.md Motion #4).
 */
export function OptionRow({ id, questionFieldId, questionIndex, optionIndex, isCorrect, register, onMarkCorrect }: Props) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
  const letter = OPTION_LETTERS[optionIndex] ?? String(optionIndex + 1)
  const inputId = `q${questionFieldId}-opt-${optionIndex}`

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "relative flex items-center gap-1 rounded-2xl bg-muted/60 pr-3 ring-1 ring-border/60 transition-shadow has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 motion-reduce:transition-none",
        isDragging && "z-10 shadow-float",
      )}
    >
      {isCorrect && (
        <motion.span
          aria-hidden
          layoutId={`correct-${questionFieldId}`}
          // Measure layout only when the frame moves to another option, not on every drag frame.
          layoutDependency={isCorrect}
          transition={SPRING}
          className="absolute inset-0 rounded-2xl border-2 border-success bg-success-soft"
        />
      )}

      <button
        ref={setActivatorNodeRef}
        type="button"
        className="relative grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-full text-muted-foreground outline-none hover:bg-background/70 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
        aria-label={t("review.v2.dragOption", { label: letter })}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>

      <button
        type="button"
        onClick={onMarkCorrect}
        aria-pressed={isCorrect}
        aria-label={isCorrect ? t("review.v2.optionIsCorrect", { label: letter }) : t("review.v2.markOptionCorrect", { label: letter })}
        title={isCorrect ? t("questionEditor.correctAnswer") : t("questionEditor.markAsCorrect")}
        className="group/letter relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full text-xs font-extrabold transition-[background-color,color,scale] duration-200 ease-spring group-active/letter:scale-90 motion-reduce:transition-none motion-reduce:group-active/letter:scale-100",
            isCorrect
              ? "bg-success text-background"
              : "bg-card text-muted-foreground ring-1 ring-border group-hover/letter:bg-success-soft group-hover/letter:text-success",
          )}
        >
          {letter}
        </span>
      </button>

      <label htmlFor={inputId} className="sr-only">
        {t("questionEditor.optionPlaceholder", { label: letter })}
      </label>
      <input
        id={inputId}
        {...register(`questions.${questionIndex}.options.${optionIndex}.text`)}
        placeholder={t("questionEditor.optionPlaceholder", { label: letter })}
        className={cn(
          "relative h-11 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground",
          isCorrect && "font-bold text-success",
        )}
      />

      {isCorrect && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={POP}
          className="relative hidden shrink-0 items-center gap-1 text-xs font-bold text-success sm:flex"
        >
          <Check className="size-4" aria-hidden />
          {t("questionEditor.correct")}
        </motion.span>
      )}
    </li>
  )
}
