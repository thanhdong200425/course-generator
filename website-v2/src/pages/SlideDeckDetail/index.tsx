import { Link, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ArrowLeft } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { staggerList } from "@/lib/motion"
import { useSlideDeckByIdQuery } from "@/services/slide.service"
import { DeckDetailError, DeckDetailSkeleton } from "./components/DeckDetailStates"
import { DeckDetailHeader } from "./components/DeckDetailHeader"
import { SlideCard } from "./components/SlideCard"

/** 404 (no deck) or 403 (another teacher's deck): show "not found", not "try again". */
const isNotFound = (err: unknown) => {
  const status = (err as { response?: { status?: number } } | null)?.response?.status
  return status === 404 || status === 403
}

/** Slide deck detail (`/slide-decks/:id`): a saved deck, read only, with export to PPTX or PDF. */
export default function SlideDeckDetail() {
  const { t } = useTranslation()
  const { id = "" } = useParams()
  const {
    data: deck,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useSlideDeckByIdQuery(id, {
    retry: (count, err) => !isNotFound(err) && count < 2,
  })

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <Button variant="ghost" size="sm" asChild className="-ml-3 self-start">
        <Link to="/generated-slides">
          <ArrowLeft aria-hidden />
          {t("slideDeckDetail.backToDecks")}
        </Link>
      </Button>

      {isPending && <DeckDetailSkeleton />}
      {isError && <DeckDetailError notFound={isNotFound(error)} onRetry={() => refetch()} retrying={isFetching} />}
      {deck && !isError && (
        <>
          <DeckDetailHeader deck={deck} />
          <motion.ol variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-5">
            {deck.slides.map((slide, i) => (
              <SlideCard key={i} slide={slide} index={i} />
            ))}
          </motion.ol>
        </>
      )}
    </div>
  )
}
