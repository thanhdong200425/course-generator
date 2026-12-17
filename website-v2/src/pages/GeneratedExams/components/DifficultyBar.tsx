import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface Props {
  easy: number
  medium: number
  hard: number
  total: number
  className?: string
}

/**
 * The easy / medium / hard mix as one thin bar: green, amber, red parts.
 * Screen readers get the 3 counts as text.
 * Also used by the Exam detail page.
 */
export function DifficultyBar({ easy, medium, hard, total, className }: Props) {
  const { t } = useTranslation()
  const safeTotal = total || 1
  const label = [
    t("examDetail.easyCount", { count: easy }),
    t("examDetail.mediumCount", { count: medium }),
    t("examDetail.hardCount", { count: hard }),
  ].join(", ")

  return (
    <span role="img" aria-label={label} className={cn("flex h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <span className="bg-success" style={{ width: `${(easy / safeTotal) * 100}%` }} />
      <span className="bg-warning" style={{ width: `${(medium / safeTotal) * 100}%` }} />
      <span className="bg-destructive" style={{ width: `${(hard / safeTotal) * 100}%` }} />
    </span>
  )
}
