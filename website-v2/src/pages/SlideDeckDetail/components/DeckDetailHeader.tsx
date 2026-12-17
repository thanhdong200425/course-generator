import { useTranslation } from "react-i18next"
import { formatRelativeDate } from "@/helpers/date"
import type { SlideDeck } from "@/types/models/slide-deck.model"
import { useSlideExport } from "../hooks/useSlideExport"
import { DeckChips } from "./DeckChips"
import { SlideExportMenu } from "./SlideExportMenu"

/** Deck title, chips, the last update, and the export menu. */
export function DeckDetailHeader({ deck }: { deck: SlideDeck }) {
  const { t } = useTranslation()
  const { exporting, run } = useSlideExport()

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance break-words md:text-4xl">{deck.title}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DeckChips numSlides={deck.slides.length} density={deck.density} language={deck.language} />
          <span className="text-sm text-muted-foreground">{t("slides.updated", { date: formatRelativeDate(deck.updatedAt) })}</span>
        </div>
      </div>
      <SlideExportMenu
        exporting={exporting}
        onExport={(format) => run(format, { title: deck.title, slides: deck.slides })}
        disabled={deck.slides.length === 0}
        className="self-start"
      />
    </header>
  )
}
