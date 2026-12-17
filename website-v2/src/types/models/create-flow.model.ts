/**
 * Contracts between the create-flow pages: Upload Hub → Generating → Review (or Slide review).
 *
 * - The job kind is in the URL (`?kind=`), so a refresh on Generating still polls the right endpoint.
 * - Slide settings travel in router state to Generating. Generating copies them into the Slide review draft (lib/slide-draft.ts).
 */
export type GenerationJobKind = "exam" | "slide"

export type GenerationJobStatus = "PENDING" | "RUNNING" | "DONE" | "FAILED"

/** GET /generate-questions/jobs/:id and GET /generate-slides/jobs/:id */
export interface GenerationJobResponse {
  id: string
  status: GenerationJobStatus
  /** 0–100 */
  progress: number
  /** Exam: GeneratedQuestionResponse[]. Slides: the slide list. Null until DONE. */
  result: unknown[] | null
  error: string | null
}

/** Router state for slide jobs (Upload Hub → Generating → Slide review). */
export interface SlideJobSettings {
  numSlides: number
  density: "concise" | "balanced" | "detailed"
  language: "en" | "vi"
}

export const generatingPath = (jobId: string, kind: GenerationJobKind) =>
  `/generating?jobId=${encodeURIComponent(jobId)}&kind=${kind}`

export const reviewPath = (jobId: string) => `/review?jobId=${encodeURIComponent(jobId)}`

export const slideReviewPath = (jobId: string) => `/slide-review?jobId=${encodeURIComponent(jobId)}`
