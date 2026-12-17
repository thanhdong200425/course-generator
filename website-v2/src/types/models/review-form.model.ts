import type { QuestionSourceInfo } from "./question-source.model"

/**
 * Form values of the Review page (one draft exam before it is saved).
 * Copied from the old app (website/src/components/SortableOptionRow.tsx).
 */
export interface OptionField {
  text: string
}

export interface QuestionFormField {
  text: string
  difficulty: "Easy" | "Medium" | "Hard"
  explanation: string
  /** Index in `options` of the correct answer. Options can be reordered, so this is an index, not a letter. */
  correctIndex: number
  options: OptionField[]
  /**
   * Generation snapshot. The inputs never edit it: it stays on the field so reorder,
   * the session draft, and save keep it. Absent for hand-added questions and old data.
   */
  sourceInfo?: QuestionSourceInfo | null
}

export interface ReviewFormValues {
  questions: QuestionFormField[]
}
