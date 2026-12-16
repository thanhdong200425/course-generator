import type { RefObject } from "react"
import type { Control } from "react-hook-form"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { ReviewFormValues } from "@/types/models/review-form.model"
import { useDraftAutosave } from "../hooks/useDraftAutosave"

interface Props {
  jobId: string
  generated: GeneratedQuestionResponse[]
  control: Control<ReviewFormValues>
  savedRef: RefObject<boolean>
}

/** Renders nothing. It only keeps the sessionStorage draft up to date (see useDraftAutosave). */
export function DraftAutosave(props: Props) {
  useDraftAutosave(props)
  return null
}
