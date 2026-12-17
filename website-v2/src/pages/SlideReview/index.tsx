import { useEffect, type ReactNode } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { FlowSteps } from "@/components/common/FlowSteps"
import { readSavedSlideDeckId } from "@/lib/slide-draft"
import { SlideReviewEditor } from "./components/SlideReviewEditor"
import { SlideReviewEmpty, SlideReviewSkeleton } from "./components/SlideReviewStates"
import { useSlideSource } from "./hooks/useSlideSource"

/**
 * Slide review (`/slide-review?jobId=…`): the last step of the create flow for slides.
 * The teacher edits, duplicates and removes slides, then saves or exports the deck.
 * The slides come from the sessionStorage draft, or from the job result (see useSlideSource).
 */
export default function SlideReview() {
  const [searchParams] = useSearchParams()
  const jobId = searchParams.get("jobId")

  if (!jobId) {
    return (
      <PageColumn>
        <SlideReviewEmpty />
      </PageColumn>
    )
  }
  // This job was already saved in this browser: open that deck, so it is not saved twice.
  const savedDeckId = readSavedSlideDeckId(jobId)
  if (savedDeckId) return <RedirectToSavedDeck deckId={savedDeckId} />
  // key: a new job id starts a fresh page state (editor, draft read).
  return <SlideReviewPage key={jobId} jobId={jobId} />
}

function SlideReviewPage({ jobId }: { jobId: string }) {
  const source = useSlideSource(jobId)

  return (
    <PageColumn>
      {source.status === "loading" && <SlideReviewSkeleton />}
      {source.status === "empty" && <SlideReviewEmpty />}
      {source.status === "ready" && (
        <SlideReviewEditor jobId={jobId} generated={source.generated} settings={source.settings} initialSlides={source.initialSlides} />
      )}
    </PageColumn>
  )
}

function PageColumn({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-7 pt-4">
      <FlowSteps current="review" />
      {children}
    </div>
  )
}

function RedirectToSavedDeck({ deckId }: { deckId: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  useEffect(() => {
    toast.info(t("slideReview.alreadySaved"))
    navigate(`/slide-decks/${deckId}`, { replace: true })
  }, [deckId, navigate, t])
  return null
}
