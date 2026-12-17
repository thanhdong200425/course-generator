import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { SlideDensity, SlideLanguage } from "@/types/dtos/generate-slides.dto"

interface Props {
  numSlides: number
  density: SlideDensity
  language: SlideLanguage
  className?: string
}

/**
 * Slide count, density and language as small grey pills.
 * Used by the slide deck pages (Generated slides, Slide deck detail).
 */
export function DeckChips({ numSlides, density, language, className }: Props) {
  const { t } = useTranslation()
  const chips = [
    t("slides.slideCount", { count: numSlides }),
    t(`slides.density.${density}`, { defaultValue: density }),
    t(`uploadHub.language.${language}`, { defaultValue: language.toUpperCase() }),
  ]
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {chips.map((chip) => (
        <li key={chip}>
          <Badge variant="secondary" className="font-bold">
            {chip}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
