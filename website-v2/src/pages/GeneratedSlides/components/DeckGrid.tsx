import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Presentation } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { formatRelativeDate } from "@/helpers/date"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { DeckChips } from "@/pages/SlideDeckDetail/components/DeckChips"
import type { SlideDeckListItem } from "@/types/models/slide-deck.model"

/** Decks as rounded cards (same look as the Dashboard "Tiếp tục" cards). The whole card opens the deck. */
export function DeckGrid({ decks }: { decks: SlideDeckListItem[] }) {
  const { t } = useTranslation()

  return (
    <motion.ul variants={staggerList} initial="hidden" animate="visible" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {decks.map((deck) => (
        <motion.li key={deck.id} variants={fadeUpItem}>
          <Link
            to={`/slide-decks/${deck.id}`}
            className="flex h-full flex-col gap-3 rounded-xl bg-card p-5 shadow-card outline-none transition-[translate,box-shadow,scale] duration-300 ease-spring hover:-translate-y-1 hover:shadow-float focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:hover:translate-y-0 dark:ring-1 dark:ring-border"
          >
            <LibraryTile icon={Presentation} />
            <span className="flex flex-col gap-0.5">
              <span className="line-clamp-2 min-h-[2.6em] leading-snug font-bold break-words">{deck.title}</span>
              {deck.subject?.name && <span className="truncate text-sm text-muted-foreground">{deck.subject.name}</span>}
            </span>
            <DeckChips numSlides={deck.numSlides} density={deck.density} language={deck.language} />
            <span className="mt-auto text-sm text-muted-foreground">
              {t("slides.updated", { date: formatRelativeDate(deck.updatedAt) })}
            </span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  )
}
