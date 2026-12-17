import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { LayoutGrid, List } from "@/components/icons"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { SPRING } from "@/lib/motion"
import type { LibraryView } from "./use-library-view"

const OPTIONS = [
  { value: "grid", icon: LayoutGrid, labelKey: "library.viewGrid" },
  { value: "list", icon: List, labelKey: "library.viewList" },
] as const

/** Two icon buttons (grid / list). The blue pill slides to the chosen one. */
export function LibraryViewToggle({ value, onChange }: { value: LibraryView; onChange: (view: LibraryView) => void }) {
  const { t } = useTranslation()
  // One layoutId per toggle, so two toggles on one page never share a pill.
  const pillId = useId()

  return (
    <div role="group" aria-label={t("library.viewLabel")} className="inline-flex h-11 items-center gap-1 rounded-full bg-muted p-1">
      {OPTIONS.map(({ value: option, icon: Icon, labelKey }) => {
        const active = value === option
        return (
          <Tooltip key={option}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-pressed={active}
                aria-label={t(labelKey)}
                onClick={() => onChange(option)}
                className={cn(
                  "relative isolate grid size-9 cursor-pointer place-items-center rounded-full outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={pillId}
                    transition={SPRING}
                    className="absolute inset-0 -z-10 rounded-full bg-primary shadow-[0_3px_0_var(--primary-edge)]"
                  />
                )}
                <Icon className="size-[18px]" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent>{t(labelKey)}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
