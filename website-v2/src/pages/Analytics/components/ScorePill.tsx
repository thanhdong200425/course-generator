import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { TONE_PILL, formatScore, scoreTone } from "../score-utils"

/** A score in a soft colored pill (green / blue / amber / red). "—" in grey when there is no score. */
export function ScorePill({ score, className }: { score: number | null | undefined; className?: string }) {
  const { i18n } = useTranslation()
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 text-sm font-bold whitespace-nowrap tabular-nums",
        TONE_PILL[scoreTone(score)],
        className,
      )}
    >
      {formatScore(score, i18n.language)}
    </span>
  )
}
