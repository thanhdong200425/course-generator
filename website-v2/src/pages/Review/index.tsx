import { useEffect } from "react"
import { Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { readSavedExamId } from "@/lib/saved-exams"
import { FlowSteps } from "@/components/common/FlowSteps"
import { ReviewEditor } from "./components/ReviewEditor"
import { ReviewEmpty, ReviewSkeleton } from "./components/ReviewStates"
import { useReviewSource } from "./hooks/useReviewSource"

/**
 * Review (`/review?jobId=…`): the last step of the create flow.
 * The teacher edits, reorders and checks the generated questions, then saves or exports the exam.
 * The questions come from the sessionStorage draft, or from the job result (see useReviewSource).
 */
export default function Review() {
  const [searchParams] = useSearchParams()
  const jobId = searchParams.get("jobId")
  if (!jobId) return <Navigate to="/upload-hub" replace />
  // This job was already saved in this browser: open that exam, so it is not saved twice.
  const savedExamId = readSavedExamId(jobId)
  if (savedExamId) return <RedirectToSavedExam examId={savedExamId} />
  // key: a new job id starts a fresh page state (form, draft read).
  return <ReviewPage key={jobId} jobId={jobId} />
}

function ReviewPage({ jobId }: { jobId: string }) {
  const source = useReviewSource(jobId)

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <FlowSteps current="review" />
      {source.status === "loading" && <ReviewSkeleton />}
      {source.status === "empty" && <ReviewEmpty />}
      {source.status === "ready" && <ReviewEditor jobId={jobId} generated={source.generated} initialQuestions={source.initialQuestions} />}
    </div>
  )
}

function RedirectToSavedExam({ examId }: { examId: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  useEffect(() => {
    toast.info(t("review.v2.alreadySaved"), { id: "review-already-saved" })
    navigate(`/exams/${examId}`, { replace: true })
  }, [examId, navigate, t])
  return null
}
