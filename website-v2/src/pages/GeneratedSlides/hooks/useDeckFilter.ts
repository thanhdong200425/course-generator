import { useMemo, useState } from "react"
import type { SlideDeckListItem } from "@/types/models/slide-deck.model"

export type DeckSort = "updated" | "created" | "title"

export const DECK_SORTS: DeckSort[] = ["updated", "created", "title"]

/**
 * Lower case, no Vietnamese tone marks ("Chương" → "chuong").
 * Why: a teacher can type without diacritics and still find the deck.
 */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()

/** Search (title or subject) and sort for the deck list. */
export function useDeckFilter(decks: SlideDeckListItem[]) {
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<DeckSort>("updated")

  const filtered = useMemo(() => {
    const query = fold(search.trim())
    const matches = query ? decks.filter((d) => fold(d.title).includes(query) || fold(d.subject?.name ?? "").includes(query)) : decks
    const sorted = [...matches]
    if (sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title))
    else if (sort === "created") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    else sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return sorted
  }, [decks, search, sort])

  return { search, setSearch, sort, setSort, filtered }
}
