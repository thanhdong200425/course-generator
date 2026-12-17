import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { Plus, X } from "@/components/icons"
import { LibraryEmpty } from "@/components/library/LibraryEmpty"
import { LibrarySearch } from "@/components/library/LibrarySearch"
import { LibraryViewToggle } from "@/components/library/LibraryViewToggle"
import { useLibraryView } from "@/components/library/use-library-view"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { Button } from "@/components/ui/button"
import { useSlideDecksQuery } from "@/services/slide.service"
import type { UploadHandoffState } from "@/types/models/upload-handoff.model"
import { DeckGrid } from "./components/DeckGrid"
import { DeckList } from "./components/DeckList"
import { DeckSortSelect } from "./components/DeckSortSelect"
import { DecksError, DecksSkeleton } from "./components/DecksStates"
import { useDeckFilter } from "./hooks/useDeckFilter"

/** Opens Upload Hub on the Slide tab, with no files. */
const NEW_DECK_STATE: UploadHandoffState = { files: [], mode: "slide" }

/** Generated slides (`/generated-slides`): the teacher's saved slide decks, as a grid or a list. */
export default function GeneratedSlides() {
  const { t } = useTranslation()
  const { reduced } = useMotionPreference()
  const [view, setView] = useLibraryView()
  const { data: decks = [], isPending, isError, refetch, isFetching } = useSlideDecksQuery()
  const { search, setSearch, sort, setSort, filtered } = useDeckFilter(decks)

  const newDeckButton = (
    <Button asChild>
      <Link to="/upload-hub" state={NEW_DECK_STATE}>
        <Plus aria-hidden />
        {t("generatedSlides.createNew")}
      </Link>
    </Button>
  )

  const content = () => {
    if (isPending) return <DecksSkeleton view={view} />
    if (isError) return <DecksError onRetry={() => refetch()} retrying={isFetching} />
    if (decks.length === 0) {
      return (
        <LibraryEmpty title={t("generatedSlides.v2.emptyTitle")} description={t("generatedSlides.v2.emptyBody")} action={newDeckButton} />
      )
    }
    if (filtered.length === 0) {
      return (
        <LibraryEmpty
          title={t("generatedSlides.v2.noMatchTitle")}
          description={t("generatedSlides.v2.noMatchBody", { query: search.trim() })}
          action={
            <Button variant="outline" onClick={() => setSearch("")}>
              <X aria-hidden />
              {t("generatedSlides.v2.clearSearch")}
            </Button>
          }
        />
      )
    }
    return view === "grid" ? <DeckGrid decks={filtered} /> : <DeckList decks={filtered} />
  }

  return (
    <div className="flex flex-col gap-7 pt-4">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("generatedSlides.title")}</h1>
          {!isError && (
            <p className="text-muted-foreground">
              {isPending ? t("common.loading") : t("generatedSlides.deckCount", { count: decks.length })}
            </p>
          )}
        </div>
        {newDeckButton}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <LibrarySearch value={search} onChange={setSearch} placeholder={t("generatedSlides.searchPlaceholder")} />
        <div className="ml-auto flex items-center gap-3">
          <DeckSortSelect value={sort} onChange={setSort} />
          <LibraryViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {/* A short fade when the layout changes. No fade with "Reduce motion". */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.15 }}
        >
          {content()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
