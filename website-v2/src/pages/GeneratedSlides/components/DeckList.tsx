import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { Presentation } from "@/components/icons"
import { LibraryTile } from "@/components/library/LibraryTile"
import { formatRelativeDate } from "@/helpers/date"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { DeckChips } from "@/pages/SlideDeckDetail/components/DeckChips"
import type { SlideDeckListItem } from "@/types/models/slide-deck.model"

/** Decks as rows inside one rounded card. Each row opens the deck. */
export function DeckList({ decks }: { decks: SlideDeckListItem[] }) {
  return (
    <motion.ul
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="divide-y divide-border overflow-hidden rounded-xl bg-card shadow-card dark:ring-1 dark:ring-border"
    >
      {decks.map((deck) => (
        <motion.li key={deck.id} variants={fadeUpItem}>
          <Link
            to={`/slide-decks/${deck.id}`}
            className="flex min-h-[72px] items-center gap-4 px-5 py-3.5 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-muted"
          >
            <LibraryTile icon={Presentation} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-bold">{deck.title}</span>
              {deck.subject?.name && <span className="truncate text-sm text-muted-foreground">{deck.subject.name}</span>}
            </span>
            <DeckChips numSlides={deck.numSlides} density={deck.density} language={deck.language} className="hidden shrink-0 md:flex" />
            <span className="hidden w-32 shrink-0 text-right text-sm text-muted-foreground sm:block">
              {formatRelativeDate(deck.updatedAt)}
            </span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  )
}
