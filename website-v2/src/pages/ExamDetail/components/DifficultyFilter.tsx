import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { DifficultyFilterValue } from "../exam-detail-utils"

const OPTIONS: DifficultyFilterValue[] = ["all", "easy", "medium", "hard"]

interface Props {
  value: DifficultyFilterValue
  counts: Record<DifficultyFilterValue, number>
  onChange: (value: DifficultyFilterValue) => void
}

/** All / easy / medium / hard as a segmented control with counts. The white pill slides to the chosen one. */
export function DifficultyFilter({ value, counts, onChange }: Props) {
  const { t } = useTranslation()
  const pillId = useId()

  return (
    <div role="group" aria-label={t("examDetail.v2.filterLabel")} className="inline-flex h-11 max-w-full items-center gap-1 overflow-x-auto rounded-full bg-muted p-1">
      {OPTIONS.map((option) => {
        const active = value === option
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={cn(
              "relative isolate inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-bold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && <motion.span layoutId={pillId} transition={SPRING} className="absolute inset-0 -z-10 rounded-full bg-card shadow-card" />}
            {option === "all" ? t("examDetail.filterAll") : t(`difficulty.${option}`)}
            <span className="font-semibold text-muted-foreground tabular-nums">{counts[option]}</span>
          </button>
        )
      })}
    </div>
  )
}
