import { useEffect, useRef, type RefObject } from "react"
import { useWatch, type Control } from "react-hook-form"
import { writeReviewDraft } from "@/lib/review-draft"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { ReviewFormValues } from "@/types/models/review-form.model"

const DEBOUNCE_MS = 500

interface Options {
  jobId: string
  generated: GeneratedQuestionResponse[]
  control: Control<ReviewFormValues>
  /**
   * Set to true (at once, not via state) when the exam is saved.
   * Why a ref: a timer may fire before React re-renders, and it must not bring back the cleared draft.
   */
  savedRef: RefObject<boolean>
}

/**
 * Write the teacher's edits to the sessionStorage draft, 500 ms after the last change.
 * A pending write also runs when the page closes, so a quick "edit, then leave" is not lost.
 *
 * Call it from a small component that renders nothing: useWatch re-renders the caller on
 * every key press, and we do not want the whole question list to re-render.
 */
export function useDraftAutosave({ jobId, generated, control, savedRef }: Options) {
  const questions = useWatch({ control, name: "questions" })
  const pending = useRef<(() => void) | null>(null)

  useEffect(() => {
    const write = () => {
      pending.current = null
      if (savedRef.current) return
      writeReviewDraft({ jobId, generated, edited: questions, updatedAt: Date.now() })
    }
    pending.current = write
    const timer = window.setTimeout(write, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [questions, jobId, generated, savedRef])

  // Flush on unmount (navigation away inside the 500 ms window).
  useEffect(() => () => pending.current?.(), [])
}
