import { useCallback, useRef, useState } from "react"
import { motion } from "motion/react"
import { useFieldArray, useForm } from "react-hook-form"
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { staggerList } from "@/lib/motion"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { QuestionFormField, ReviewFormValues } from "@/types/models/review-form.model"
import { useExamExport } from "../hooks/useExamExport"
import { useSortableA11y } from "../hooks/useSortableA11y"
import { DraftAutosave } from "./DraftAutosave"
import { ExamExportSheet } from "./ExamExportSheet"
import { ExportTitleDialog } from "./ExportTitleDialog"
import { QuestionCard } from "./QuestionCard"
import { ReviewActionBar } from "./ReviewActionBar"
import { ReviewHeader } from "./ReviewHeader"
import { SaveExamDialog } from "./SaveExamDialog"

interface Props {
  jobId: string
  generated: GeneratedQuestionResponse[]
  initialQuestions: QuestionFormField[]
}

/**
 * The form of the Review page: header, the sortable question list, the action bar and dialogs.
 * Mount it with `key={jobId}`: useForm reads `defaultValues` only once.
 */
export function ReviewEditor({ jobId, generated, initialQuestions }: Props) {
  const { control, register, setValue, getValues } = useForm<ReviewFormValues>({
    defaultValues: { questions: initialQuestions },
  })
  // keyName "rhfId": the default "id" key would clash if a question ever has an `id` field.
  const { fields, move } = useFieldArray({ control, name: "questions", keyName: "rhfId" })

  const savedRef = useRef(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const getQuestions = useCallback(() => getValues("questions"), [getValues])
  // Destructure: the React compiler lint treats an object that holds a ref as a ref.
  const { format, job, isExporting, sheetRef, choose, cancel, start } = useExamExport(getQuestions)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const a11y = useSortableA11y("question")

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = fields.findIndex((f) => f.rhfId === active.id)
    const to = fields.findIndex((f) => f.rhfId === over.id)
    if (from !== -1 && to !== -1) move(from, to)
  }

  return (
    <>
      <ReviewHeader control={control} count={fields.length} />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} accessibility={a11y}>
        <SortableContext items={fields.map((f) => f.rhfId)} strategy={verticalListSortingStrategy}>
          <motion.ul variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-5">
            {fields.map((field, index) => (
              <QuestionCard key={field.rhfId} id={field.rhfId} index={index} control={control} register={register} setValue={setValue} />
            ))}
          </motion.ul>
        </SortableContext>
      </DndContext>

      <ReviewActionBar
        count={fields.length}
        isExporting={isExporting}
        onExport={choose}
        onSave={() => setSaveOpen(true)}
      />

      <DraftAutosave jobId={jobId} generated={generated} control={control} savedRef={savedRef} />

      <SaveExamDialog open={saveOpen} onOpenChange={setSaveOpen} jobId={jobId} getQuestions={getQuestions} savedRef={savedRef} />

      <ExportTitleDialog format={format} isExporting={isExporting} onCancel={cancel} onConfirm={start} />

      {job?.format === "pdf" && <ExamExportSheet ref={sheetRef} title={job.title} questions={job.questions} />}
    </>
  )
}
