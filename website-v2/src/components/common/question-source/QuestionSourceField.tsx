import { useWatch, type Control } from "react-hook-form"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { NoSourceBadge } from "./NoSourceBadge"
import { QuestionSourceButton } from "./QuestionSourceButton"

interface Props {
  control: Control<ReviewFormValues>
  index: number
}

/**
 * Source button for one question in a form.
 * The watch lives here, not in the card: typing would otherwise re-render the whole editor
 * (same reason the draft autosave is its own component).
 */
export function QuestionSourceField({ control, index }: Props) {
  const question = useWatch({ control, name: `questions.${index}` })
  const current = {
    question: question?.text ?? "",
    options: (question?.options ?? []).map((option) => option?.text ?? ""),
  }

  return (
    <>
      <NoSourceBadge sourceInfo={question?.sourceInfo} />
      <QuestionSourceButton sourceInfo={question?.sourceInfo} current={current} />
    </>
  )
}
