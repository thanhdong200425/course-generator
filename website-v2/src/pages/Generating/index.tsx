import { useEffect } from "react"
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"
import { ArrowLeft, TriangleAlert } from "@/components/icons"
import axiosInstance from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import { Button } from "@/components/ui/button"
import { FlowSteps } from "@/components/common/FlowSteps"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { readReviewDraft, writeReviewDraft } from "@/lib/review-draft"
import { pickSlideSettings, readSlideDraft, writeSlideDraft } from "@/lib/slide-draft"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { GeneratedSlideResponse } from "@/types/dtos/generate-slides.dto"
import { reviewPath, slideReviewPath, type GenerationJobKind, type GenerationJobResponse } from "@/types/models/create-flow.model"
import { GenerationSteps } from "./components/GenerationSteps"
import { ProgressRing } from "./components/ProgressRing"

const POLL_MS = 2000

/**
 * Step 3 of the create flow: wait for the AI job, then open Review (exam) or Slide review.
 * URL: /generating?jobId=…&kind=exam|slide. The kind is in the URL, so a refresh still polls the right endpoint
 * (the old page kept it only in router state).
 */
export default function Generating() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { reduced } = useMotionPreference()
  const [params] = useSearchParams()
  const jobId = params.get("jobId")
  const kindParam = params.get("kind")
  const kind: GenerationJobKind = kindParam === "slide" ? "slide" : "exam"

  const { data, isError } = useQuery({
    queryKey: ["generation-job", kind, jobId],
    enabled: !!jobId,
    queryFn: () =>
      axiosInstance.get<unknown, GenerationJobResponse>(
        kind === "slide" ? API_ENDPOINTS.SLIDE_GENERATION.JOB_STATUS(jobId!) : API_ENDPOINTS.EXAM_GENERATION.JOB_STATUS(jobId!),
      ),
    // Poll until the job ends. A network error keeps polling (react-query retries), like the old page.
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === "DONE" || status === "FAILED" ? false : POLL_MS
    },
    refetchOnWindowFocus: false,
  })

  const status = data?.status
  const failed = status === "FAILED"
  const done = status === "DONE"
  const progress = done ? 100 : (data?.progress ?? 0)

  // DONE: hand the result to the next page.
  useEffect(() => {
    if (!done || !jobId) return
    const result = Array.isArray(data?.result) ? data.result : []
    const timer = window.setTimeout(
      () => {
        if (kind === "slide") {
          // Same as the exam branch: keep the slides in a sessionStorage draft, so a refresh on Slide review keeps them.
          if (!readSlideDraft(jobId)) {
            writeSlideDraft({
              jobId,
              generated: result as GeneratedSlideResponse[],
              edited: null,
              settings: pickSlideSettings(location.state),
              updatedAt: Date.now(),
            })
          }
          navigate(slideReviewPath(jobId), { replace: true })
          return
        }
        // Keep the teacher's edits if Review already has a draft for this job (for example after Back).
        if (!readReviewDraft(jobId)) {
          writeReviewDraft({ jobId, generated: result as GeneratedQuestionResponse[], edited: null, updatedAt: Date.now() })
        }
        navigate(reviewPath(jobId), { replace: true })
      },
      reduced ? 0 : 700, // a short pause so the teacher sees 100% and the last check
    )
    return () => window.clearTimeout(timer)
  }, [done, jobId, kind, data, navigate, location.state, reduced])

  if (!jobId) return <Navigate to="/upload-hub" replace />

  const title = failed ? t("generating.titleFailed") : kind === "slide" ? t("generating.titleSlides") : t("generating.titleQuestions")
  const description = failed
    ? t("generating.descFailed")
    : !data || status === "PENDING"
      ? t("generating.descStarting")
      : kind === "slide"
        ? t("generating.descSlides")
        : t("generating.descQuestions")

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="mx-auto flex max-w-[560px] flex-col gap-8 pt-6">
      <motion.div variants={fadeUpItem}>
        <FlowSteps current="generating" />
      </motion.div>

      <motion.section
        variants={fadeUpItem}
        className="flex flex-col items-center gap-6 rounded-[34px] bg-card px-6 py-10 text-center shadow-float ring-1 ring-border sm:px-10"
        aria-live="polite"
      >
        {failed ? (
          <span className="grid size-[168px] place-items-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-16" aria-hidden />
          </span>
        ) : (
          <ProgressRing value={progress} />
        )}

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-balance">{done ? t("generating.progressDone") : title}</h1>
          <p className="text-muted-foreground text-pretty">{description}</p>
        </div>

        {!failed && <GenerationSteps progress={progress} kind={kind} />}

        {failed || isError ? (
          <Button asChild variant={failed ? "default" : "outline"}>
            <Link to="/upload-hub">
              <ArrowLeft aria-hidden />
              {t("generating.goBack")}
            </Link>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">{t("generating.v2.stayHint")}</p>
        )}
      </motion.section>
    </motion.div>
  )
}
