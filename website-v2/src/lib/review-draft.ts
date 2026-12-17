import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { QuestionFormField } from "@/types/models/review-form.model"

/**
 * The Review draft lives in sessionStorage, keyed by job id, until the exam is saved.
 * Why: the old app kept it only in router state, so a refresh lost every edit.
 * sessionStorage (not localStorage): one tab, cleared when the tab closes, no stale drafts later.
 */
export interface ReviewDraft {
  jobId: string
  /** The questions as Gemini returned them (set by Generating). */
  generated: GeneratedQuestionResponse[]
  /** The teacher's edits (set by Review), including each question's sourceInfo. Null until the first edit. */
  edited: QuestionFormField[] | null
  updatedAt: number
}

const key = (jobId: string) => `tm-review-draft:${jobId}`

export function readReviewDraft(jobId: string): ReviewDraft | null {
  try {
    const raw = sessionStorage.getItem(key(jobId))
    return raw ? (JSON.parse(raw) as ReviewDraft) : null
  } catch {
    return null // broken JSON or storage blocked: treat as no draft
  }
}

export function writeReviewDraft(draft: ReviewDraft): void {
  try {
    sessionStorage.setItem(key(draft.jobId), JSON.stringify({ ...draft, updatedAt: Date.now() }))
  } catch {
    // Storage full or blocked: the page still works, only a refresh loses edits.
  }
}

export function clearReviewDraft(jobId: string): void {
  sessionStorage.removeItem(key(jobId))
}
