import { useTranslation } from "react-i18next"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DECK_SORTS, type DeckSort } from "../hooks/useDeckFilter"

const isDeckSort = (v: string): v is DeckSort => (DECK_SORTS as string[]).includes(v)

/** Sort order of the deck list: last updated, date created, or title A–Z. */
export function DeckSortSelect({ value, onChange }: { value: DeckSort; onChange: (value: DeckSort) => void }) {
  const { t } = useTranslation()
  return (
    <Select value={value} onValueChange={(v) => isDeckSort(v) && onChange(v)}>
      <SelectTrigger aria-label={t("generatedSlides.sortBy")} className="h-11 min-w-44 rounded-full pr-3 pl-4 font-semibold">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {DECK_SORTS.map((sort) => (
          <SelectItem key={sort} value={sort} className="min-h-11 rounded-xl pl-3">
            {t(`generatedSlides.sort.${sort}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
