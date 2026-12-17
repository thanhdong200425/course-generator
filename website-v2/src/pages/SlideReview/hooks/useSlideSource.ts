import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { axiosInstance } from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import { readSlideDraft, writeSlideDraft, type SlideDraft, type SlideDraftSettings } from "@/lib/slide-draft"
import type { GenerationJobResponse } from "@/types/models/create-flow.model"
import type { GeneratedSlideResponse } from "@/types/dtos/generate-slides.dto"
import type { Slide } from "@/types/models/slide-deck.model"
import { isSlideList } from "../slide-review-utils"

export type SlideSource =
  | { status: "loading" }
  | { status: "empty" }
  | {
      status: "ready"
      /** The slides as the AI returned them. Kept in every draft write. */
      generated: GeneratedSlideResponse[]
      settings: SlideDraftSettings
      /** First slides of the editor: the saved edits, or the generated slides. */
      initialSlides: Slide[]
    }

/** GET the job once. When it is DONE, keep its result as the draft, so a refresh does not fetch again. */
async function fetchJobAsDraft(jobId: string): Promise<SlideDraft | null> {
  // The axios interceptor returns `response.data`, so the value is the job itself.
  const job = (await axiosInstance.get(API_ENDPOINTS.SLIDE_GENERATION.JOB_STATUS(jobId))) as unknown as GenerationJobResponse
  if (job.status !== "DONE" || !isSlideList(job.result) || job.result.length === 0) return null
  // The job does not store the Upload Hub settings, so they are empty here.
  const draft: SlideDraft = { jobId, generated: job.result, edited: null, settings: {}, updatedAt: Date.now() }
  writeSlideDraft(draft)
  return draft
}

function toReady(draft: SlideDraft): SlideSource {
  if (!isSlideList(draft.generated) || draft.generated.length === 0) return { status: "empty" }
  // An empty edited list is kept: the teacher removed every slide on purpose.
  const edited = isSlideList(draft.edited) ? draft.edited : null
  return { status: "ready", generated: draft.generated, settings: draft.settings ?? {}, initialSlides: edited ?? draft.generated }
}

/**
 * Where the Slide review slides come from:
 * 1. The draft in sessionStorage (set by Generating, then by our own autosave).
 * 2. If there is none (for example a new tab), the job result from the backend, fetched once.
 * 3. Else "empty": the page shows a message with a link to Upload Hub.
 */
export function useSlideSource(jobId: string): SlideSource {
  // Read storage once per job id. Later writes come from this page, so we do not need to read again.
  const [stored] = useState(() => readSlideDraft(jobId))

  const job = useQuery({
    queryKey: ["slide-review", "generation-job", jobId],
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
