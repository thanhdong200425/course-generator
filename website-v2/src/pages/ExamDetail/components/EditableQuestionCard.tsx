import type { FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Controller, useFieldArray, useWatch, type Control, type UseFormRegister, type UseFormSetValue } from "react-hook-form"
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { QuestionSourceField } from "@/components/common/question-source"
import { GripVertical, Lightbulb, Trash2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { fadeUpItem } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { DifficultySelect } from "@/pages/Review/components/DifficultySelect"
import { OptionRow } from "@/pages/Review/components/OptionRow"
import { useSortableA11y } from "@/pages/Review/hooks/useSortableA11y"

interface Props {
  /** RHF field id of this question. Also the dnd-kit id. */
  id: string
  index: number
  control: Control<ReviewFormValues>
  register: UseFormRegister<ReviewFormValues>
  setValue: UseFormSetValue<ReviewFormValues>
  onDelete: () => void
}

/** Where the correct answer goes when one option moves from `from` to `to`. */
function correctIndexAfterMove(correct: number, from: number, to: number): number {
  if (correct === from) return to
  if (from < to && correct > from && correct <= to) return correct - 1
  if (from > to && correct >= to && correct < from) return correct + 1
  return correct
}

const CSS_SUPPORTS_FIELD_SIZING = typeof window !== "undefined" && window.CSS?.supports?.("field-sizing", "content")

/** Fallback for browsers without `field-sizing: content` (the Textarea grows by itself where it is supported). */
function growTextarea(e: FormEvent<HTMLTextAreaElement>) {
  if (CSS_SUPPORTS_FIELD_SIZING) return
  const el = e.currentTarget
  el.style.height = "auto"
  el.style.height = `${el.scrollHeight}px`
}

/**
 * One editable question of a saved exam.
 * Same editor as the Review QuestionCard (drag, click a letter to set the answer, difficulty, explanation),
 * plus a delete button. It is a copy because the Review card has no place for extra header buttons.
 */
export function EditableQuestionCard({ id, index, control, register, setValue, onDelete }: Props) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })

  const { fields: optionFields, move: moveOption } = useFieldArray({ control, name: `questions.${index}.options` as const })
  const correctIndex = useWatch({ control, name: `questions.${index}.correctIndex` })

  const optionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const optionA11y = useSortableA11y("option")

  const handleOptionDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = optionFields.findIndex((f) => f.id === active.id)
    const to = optionFields.findIndex((f) => f.id === over.id)
    if (from === -1 || to === -1) return
    // Keep the same option marked as correct after the move (the letter changes, the answer does not).
    const nextCorrect = correctIndexAfterMove(correctIndex, from, to)
    moveOption(from, to)
    if (nextCorrect !== correctIndex) setValue(`questions.${index}.correctIndex`, nextCorrect, { shouldDirty: true })
  }

  const number = index + 1
  const questionId = `q${id}-text`
  const explanationId = `q${id}-explanation`

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("relative", isDragging && "z-20")}>
      <motion.article
        variants={fadeUpItem}
        aria-label={t("review.v2.questionLabel", { number })}
        className={cn(
          "flex flex-col gap-4 rounded-xl bg-card p-4 shadow-card transition-[scale,box-shadow] duration-200 ease-spring motion-reduce:transition-none sm:p-6 dark:ring-1 dark:ring-border",
          // The dragged card lifts (DESIGN.md Motion #3).
          isDragging && "scale-[1.02] shadow-float ring-2 ring-primary/40 motion-reduce:scale-100",
        )}
      >
        <header className="flex items-center gap-2">
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
            aria-label={t("review.v2.dragQuestion", { number })}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-5" aria-hidden />
          </button>
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-sm font-extrabold text-accent-foreground tabular-nums" aria-hidden>
            {String(number).padStart(2, "0")}
          </span>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
            <QuestionSourceField control={control} index={index} />
            <Controller
              control={control}
              name={`questions.${index}.difficulty`}
              render={({ field }) => <DifficultySelect value={field.value} onChange={field.onChange} />}
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onDelete}
                  aria-label={t("examDetail.v2.deleteQuestionNumber", { number })}
                  className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                >
                  <Trash2 className="size-5" aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("examDetail.deleteQuestion")}</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <div>
          <label htmlFor={questionId} className="sr-only">
            {t("review.v2.questionText")}
          </label>
          <Textarea
            id={questionId}
            {...register(`questions.${index}.text`)}
            rows={2}
            onInput={growTextarea}
            placeholder={t("questionEditor.questionPlaceholder")}
            className="min-h-12 resize-none border-transparent bg-transparent px-3 text-base leading-relaxed font-bold hover:border-input md:text-base dark:bg-transparent"
          />
        </div>

        <div className="flex flex-col gap-2">
          <DndContext sensors={optionSensors} collisionDetection={closestCenter} onDragEnd={handleOptionDragEnd} accessibility={optionA11y}>
            <SortableContext items={optionFields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <ul className="flex flex-col gap-2" aria-label={t("review.v2.options")}>
                {optionFields.map((opt, optIdx) => (
                  <OptionRow
                    key={opt.id}
                    id={opt.id}
                    questionFieldId={id}
                    questionIndex={index}
                    optionIndex={optIdx}
                    isCorrect={correctIndex === optIdx}
                    register={register}
                    onMarkCorrect={() => setValue(`questions.${index}.correctIndex`, optIdx, { shouldDirty: true })}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
          <p className="px-1 text-xs text-muted-foreground">{t("review.v2.pickHint")}</p>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-accent/60 px-4 py-3 has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-ring/50">
          <Lightbulb className="mt-2.5 size-4 shrink-0 text-accent-foreground" aria-hidden />
          <label htmlFor={explanationId} className="sr-only">
            {t("questionEditor.explanation")}
          </label>
          <Textarea
            id={explanationId}
            {...register(`questions.${index}.explanation`)}
            rows={2}
            onInput={growTextarea}
            placeholder={t("questionEditor.explanationPlaceholder")}
            className="min-h-10 resize-none rounded-none border-0 bg-transparent px-0 leading-relaxed shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
      </motion.article>
    </li>
  )
}
