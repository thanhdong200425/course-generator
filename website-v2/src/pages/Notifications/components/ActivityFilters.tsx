import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ActivityFilter } from "@/types/models/notification.model"
import { ACTIVITY_FILTERS } from "../activity-tones"

interface Props {
  active: ActivityFilter
  onChange: (filter: ActivityFilter) => void
}

/** All / exam / session / upload / credit as one pill track. The blue pill slides to the chosen chip. Scrolls sideways on mobile. */
export function ActivityFilters({ active, onChange }: Props) {
  const { t } = useTranslation()
  const pillId = useId()

  return (
    <div
      role="tablist"
      aria-label={t("notifications.filters.ariaLabel")}
      className="inline-flex h-12 max-w-full items-center gap-1 overflow-x-auto rounded-full bg-muted p-1 [scrollbar-width:none]"
    >
      {ACTIVITY_FILTERS.map((filter) => {
        const isActive = active === filter.id
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(filter.id)}
            className={cn(
              "relative isolate inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full px-4 text-sm font-bold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={pillId}
                transition={SPRING}
                className="absolute inset-0 -z-10 rounded-full bg-primary shadow-[0_3px_0_var(--primary-edge)]"
              />
            )}
            {t(filter.labelKey)}
          </button>
        )
      })}
    </div>
  )
}
