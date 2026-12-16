import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { axiosInstance } from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import { transformQuestions } from "@/helpers/question"
import { readReviewDraft, writeReviewDraft, type ReviewDraft } from "@/lib/review-draft"
import type { GenerationJobResponse } from "@/types/models/create-flow.model"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { QuestionFormField } from "@/types/models/review-form.model"
import { isGeneratedQuestionList } from "../review-utils"

export type ReviewSource =
  | { status: "loading" }
  | { status: "empty" }
  | {
      status: "ready"
      /** The questions as Gemini returned them. Kept in every draft write. */
      generated: GeneratedQuestionResponse[]
      /** First values of the form: the saved edits, or the generated questions. */
      initialQuestions: QuestionFormField[]
    }

/** GET the job once. When it is DONE, keep its result as the draft, so a refresh does not fetch again. */
async function fetchJobAsDraft(jobId: string): Promise<ReviewDraft | null> {
  // The axios interceptor returns `response.data`, so the value is the job itself.
  const job = (await axiosInstance.get(API_ENDPOINTS.EXAM_GENERATION.JOB_STATUS(jobId))) as unknown as GenerationJobResponse
  if (job.status !== "DONE" || !isGeneratedQuestionList(job.result) || job.result.length === 0) return null
  const draft: ReviewDraft = { jobId, generated: job.result, edited: null, updatedAt: Date.now() }
  writeReviewDraft(draft)
  return draft
}

function toReady(draft: ReviewDraft): ReviewSource {
  if (!isGeneratedQuestionList(draft.generated) || draft.generated.length === 0) return { status: "empty" }
  const edited = Array.isArray(draft.edited) && draft.edited.length > 0 ? draft.edited : null
  return {
    status: "ready",
    generated: draft.generated,
    initialQuestions: edited ?? transformQuestions(draft.generated),
  }
}

/**
 * Where the Review questions come from:
 * 1. The draft in sessionStorage (set by Generating, then by our own autosave).
 * 2. If there is none (for example a new tab), the job result from the backend, fetched once.
 * 3. Else "empty": the page shows a friendly message.
 */
export function useReviewSource(jobId: string): ReviewSource {
  // Read storage once per job id. Later writes come from this page, so we do not need to read again.
  const [stored] = useState(() => readReviewDraft(jobId))

  const job = useQuery({
    queryKey: ["review", "generation-job", jobId],
    queryFn: () => fetchJobAsDraft(jobId),
    enabled: !stored,
    retry: 1,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

  if (stored) return toReady(stored)
  if (job.isPending) return { status: "loading" }
  if (job.isError || !job.data) return { status: "empty" }
  return toReady(job.data)
}
