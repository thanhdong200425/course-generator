import { useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { useFieldArray, useForm, useWatch, type Control } from "react-hook-form"
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Plus } from "@/components/icons"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { staggerList } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { Exam } from "@/types/models/exam.model"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { countDifficulties } from "@/pages/Review/review-utils"
import { useSortableA11y } from "@/pages/Review/hooks/useSortableA11y"
import { blankFormQuestion, buildFormQuestions, type EditFormQuestion } from "../exam-detail-utils"
import { useSaveExamEdits } from "../hooks/useSaveExamEdits"
import { DiscardChangesDialog } from "./DiscardChangesDialog"
import { EditActionBar } from "./EditActionBar"
import { EditableQuestionCard } from "./EditableQuestionCard"
import { ExamHero } from "./ExamHero"

interface Props {
  exam: Exam
  /** Leave edit mode (after a save or a cancel). */
  onDone: () => void
}

/**
 * Edit mode ("Sửa đề"): title input, the sortable question editor, add / delete, and the sticky save bar.
 * Mount it only while editing: useForm reads `defaultValues` once.
 */
export function ExamEditor({ exam, onDone }: Props) {
  const { t } = useTranslation()
  const [title, setTitle] = useState(exam.title)
  const [discardOpen, setDiscardOpen] = useState(false)
  const { save, isSaving } = useSaveExamEdits(exam)

  // The form values are the Review shape. Each question also carries `itemId` / `questionId`
  // (see EditFormQuestion). RHF keeps these extra keys, and the save diff reads them from `fields`.
  const {
    control,
    register,
    setValue,
    getValues,
    formState: { isDirty },
  } = useForm<ReviewFormValues>({ defaultValues: { questions: buildFormQuestions(exam) } })
  // keyName "rhfId": the default "id" key would clash with our own ids.
  const { fields, move, append, remove } = useFieldArray({ control, name: "questions", keyName: "rhfId" })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const a11y = useSortableA11y("question")
  const canAddQuestion = !!exam.chapterId
  const hasChanges = isDirty || title !== exam.title

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = fields.findIndex((f) => f.rhfId === active.id)
    const to = fields.findIndex((f) => f.rhfId === over.id)
    if (from !== -1 && to !== -1) move(from, to)
  }

  const handleAdd = () => append(blankFormQuestion(), { focusName: `questions.${fields.length}.text` })

  const handleSave = async () => {
    // `fields` has the id metadata in the current order; getValues has the edited content.
    const ok = await save(getValues("questions"), fields as unknown as EditFormQuestion[], title)
    if (ok) onDone()
  }

  const handleCancel = () => {
    if (isSaving) return
    if (hasChanges) setDiscardOpen(true)
    else onDone()
  }

  return (
    <>
      <LiveExamHero
        control={control}
        count={fields.length}
        createdAt={exam.createdAt}
        title={
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("examDetail.titlePlaceholder")}
            aria-label={t("examDetail.titlePlaceholder")}
            disabled={isSaving}
            className="h-12 max-w-2xl text-xl font-extrabold tracking-tight md:text-xl"
          />
        }
      />

      {fields.length === 0 ? (
        <p className="rounded-xl bg-card px-6 py-12 text-center text-muted-foreground shadow-card dark:ring-1 dark:ring-border">
          {t("examDetail.noQuestionsYet")}
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} accessibility={a11y}>
          <SortableContext items={fields.map((f) => f.rhfId)} strategy={verticalListSortingStrategy}>
            <motion.ul variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-5">
              {fields.map((field, index) => (
                <EditableQuestionCard
                  key={field.rhfId}
                  id={field.rhfId}
                  index={index}
                  control={control}
                  register={register}
                  setValue={setValue}
                  onDelete={() => remove(index)}
                />
              ))}
            </motion.ul>
          </SortableContext>
        </DndContext>
      )}

      <AddQuestionButton disabled={!canAddQuestion || isSaving} showNoChapterHint={!canAddQuestion} onClick={handleAdd} />

      <EditActionBar count={fields.length} isSaving={isSaving} onCancel={handleCancel} onSave={handleSave} />

      <DiscardChangesDialog open={discardOpen} onOpenChange={setDiscardOpen} onDiscard={onDone} />
    </>
  )
}

/** The hero in edit mode. Own component, so only it re-renders when a difficulty changes (useWatch). */
function LiveExamHero({ control, ...rest }: { control: Control<ReviewFormValues>; title: ReactNode; count: number; createdAt: string }) {
  const questions = useWatch({ control, name: "questions" })
  return <ExamHero {...rest} counts={countDifficulties(questions)} />
}

/**
 * Big dashed "Thêm câu hỏi" button under the list.
 * Without a chapter the backend cannot create a question, so the button is off and a tooltip says why.
 */
function AddQuestionButton({ disabled, showNoChapterHint, onClick }: { disabled: boolean; showNoChapterHint: boolean; onClick: () => void }) {
  const { t } = useTranslation()
  const button = (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input text-sm font-bold text-muted-foreground outline-none transition-[background-color,color,scale] duration-200 ease-spring focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-primary/50 hover:bg-accent hover:text-accent-foreground active:scale-[0.99]",
      )}
    >
      <Plus className="size-5" aria-hidden />
      {t("examDetail.v2.addQuestion")}
    </button>
  )

  if (!showNoChapterHint) return button
  return (
    <Tooltip>
      {/* A disabled button gets no pointer events, so the tooltip sits on a focusable wrapper. */}
      <TooltipTrigger asChild>
        <span tabIndex={0} className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={t("examDetail.noChapterTooltip")}>
          {button}
        </span>
      </TooltipTrigger>
      <TooltipContent>{t("examDetail.noChapterTooltip")}</TooltipContent>
    </Tooltip>
  )
}
