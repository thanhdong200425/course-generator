import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  useCreateExamQuestionMutation,
  useCreateQuestionMutation,
  useDeleteExamQuestionMutation,
  useReorderExamQuestionsMutation,
  useUpdateExamMutation,
  useUpdateQuestionMutation,
} from "@/services/exam.service"
import type { Exam } from "@/types/models/exam.model"
import type { QuestionFormField } from "@/types/models/review-form.model"
import { countDifficulties } from "@/pages/Review/review-utils"
import { isQuestionChanged, isQuestionIncomplete, toQuestionBody, type EditFormQuestion } from "../exam-detail-utils"

/**
 * Saves the edits of one exam. Ported step by step from the old ExamDetail `handleSaveEdit`:
 * 1. delete the removed links, 2. create new / patch changed questions (in the new order),
 * 3. reorder if the order changed, 4. patch the title and the difficulty counts.
 * The calls run one after another, so the order of the new links is right.
 */
export function useSaveExamEdits(exam: Exam) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [isSaving, setIsSaving] = useState(false)
  // A ref, not the state: two fast clicks run in the same render, before isSaving is true.
  const savingRef = useRef(false)

  const updateExam = useUpdateExamMutation()
  const updateQuestion = useUpdateQuestionMutation()
  const createQuestion = useCreateQuestionMutation()
  const createExamQuestion = useCreateExamQuestionMutation()
  const deleteExamQuestion = useDeleteExamQuestionMutation()
  const reorderExamQuestions = useReorderExamQuestionsMutation()

  /**
   * @param content the edited values, in the new order (getValues("questions"))
   * @param meta the id metadata, by the same index (the field array items)
   * @param title the title input value
   * @returns true when everything was saved
   */
  const save = async (content: QuestionFormField[], meta: EditFormQuestion[], title: string): Promise<boolean> => {
    if (savingRef.current) return false

    if (content.some(isQuestionIncomplete)) {
      toast.error(t("examDetail.toast.cannotSave"), { description: t("examDetail.toast.questionRequirements") })
      return false
    }

    savingRef.current = true
    setIsSaving(true)
    try {
      const original = exam.examItems ?? []
      const originalById = new Map(original.map((it) => [it.id, it]))

      // 1. Delete removed links.
      const keptItemIds = new Set(meta.map((m) => m.itemId).filter(Boolean) as string[])
      for (const it of original) {
        if (!keptItemIds.has(it.id)) {
          await deleteExamQuestion.mutateAsync(it.id)
        }
      }

      // 2. Walk the edited list in order: create new, patch changed existing.
      const orderedItemIds: string[] = []
      for (let i = 0; i < content.length; i++) {
        // body has no sourceInfo. PATCH /questions/:id rejects it, and a new question has none.
        const body = toQuestionBody(content[i])
        const m = meta[i]
        if (!m?.itemId) {
          const created = await createQuestion.mutateAsync({ chapterId: exam.chapterId as string, ...body })
          const link = await createExamQuestion.mutateAsync({ examId: exam.id, questionId: created.id, orderIndex: orderedItemIds.length })
          orderedItemIds.push(link.id)
        } else {
          const orig = originalById.get(m.itemId)
          if (orig && m.questionId && isQuestionChanged(orig.question, body)) {
            await updateQuestion.mutateAsync({ id: m.questionId, body })
          }
          orderedItemIds.push(m.itemId)
        }
      }

      // 3. Save the order if it changed.
      const originalOrder = original
        .slice()
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((it) => it.id)
      const orderChanged = orderedItemIds.length !== originalOrder.length || orderedItemIds.some((oid, i) => oid !== originalOrder[i])
      if (orderedItemIds.length > 0 && orderChanged) {
        await reorderExamQuestions.mutateAsync({ examId: exam.id, orderedItemIds })
      }

      // 4. Update the exam metadata (title + new difficulty counts).
      const { easy, medium, hard } = countDifficulties(content)
      const nextTitle = title.trim() || exam.title
      const metaChanged =
        nextTitle !== exam.title ||
        content.length !== exam.totalQuestions ||
        easy !== exam.difficultyEasy ||
        medium !== exam.difficultyMedium ||
        hard !== exam.difficultyHard
      if (metaChanged) {
        await updateExam.mutateAsync({
          id: exam.id,
          body: { title: nextTitle, totalQuestions: content.length, difficultyEasy: easy, difficultyMedium: medium, difficultyHard: hard },
        })
      }

      await queryClient.invalidateQueries({ queryKey: ["exam", exam.id] })
      await queryClient.invalidateQueries({ queryKey: ["exams"] })
      toast.success(t("examDetail.toast.updateSuccess"))
      return true
    } catch (err) {
      console.error("Save exam edits failed:", err)
      toast.error(t("examDetail.toast.updateFailed"), { description: t("examDetail.toast.tryAgainLater") })
      return false
    } finally {
      savingRef.current = false
      setIsSaving(false)
    }
  }

  return { save, isSaving }
}
