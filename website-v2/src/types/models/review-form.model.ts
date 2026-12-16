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
}

export interface ReviewFormValues {
  questions: QuestionFormField[]
}
