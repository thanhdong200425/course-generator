import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { SLIDE_LAYOUTS } from "@/constants/slideLayouts"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { SlideLayout } from "@/types/dtos/generate-slides.dto"

/** The 6 slide layouts as pills. The blue pill slides to the chosen layout. */
export function LayoutPicker({
  value,
  onChange,
  labelId,
}: {
  value: SlideLayout
  onChange: (layout: SlideLayout) => void
  labelId: string
}) {
  const { t } = useTranslation()
  // One layoutId per picker, so the panel and the mobile sheet never share a pill.
  const pillId = useId()

  return (
    // Container query: 3 columns only when the picker itself is wide (the mobile Sheet), 2 in the side panel.
    <div className="@container">
      <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-1.5 rounded-3xl bg-muted p-1.5 @md:grid-cols-3">
        {SLIDE_LAYOUTS.map(({ value: layout }) => {
          const active = value === layout
          return (
            <button
              key={layout}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(layout)}
              className={cn(
                "relative isolate min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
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
              {t(`slides.layout.${layout}`)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
