import { Fragment } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Check } from "@/components/icons"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Step bar of the create flow, shown at the top of Upload Hub, Generating and Review.
 * Steps: 1 Documents · 2 Settings (both on Upload Hub) · 3 Generating · 4 Review.
 */
export type FlowStep = "documents" | "settings" | "generating" | "review"

const STEPS: { id: FlowStep; labelKey: string }[] = [
  { id: "documents", labelKey: "flowSteps.documents" },
  { id: "settings", labelKey: "flowSteps.settings" },
  { id: "generating", labelKey: "flowSteps.generating" },
  { id: "review", labelKey: "flowSteps.review" },
]

export function FlowSteps({ current, className }: { current: FlowStep; className?: string }) {
  const { t } = useTranslation()
  const currentIndex = STEPS.findIndex((s) => s.id === current)

  return (
    <ol className={cn("flex items-center justify-center gap-2", className)} aria-label={t("flowSteps.label")}>
      {STEPS.map((step, i) => {
        const done = i < currentIndex
        const active = i === currentIndex
        return (
          <Fragment key={step.id}>
            {i > 0 && <li aria-hidden className={cn("h-0.5 w-6 rounded-full sm:w-10", done || active ? "bg-primary" : "bg-border")} />}
            <li className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold transition-colors",
                  done && "bg-primary text-primary-foreground",
                  active && "bg-primary text-primary-foreground shadow-[0_2px_0_var(--primary-edge)]",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={POP}>
                    <Check className="size-4" aria-hidden />
                  </motion.span>
                ) : (
                  i + 1
                )}
              </span>
              <span className={cn("hidden text-sm font-bold sm:inline", active ? "text-foreground" : "text-muted-foreground")}>
                {t(step.labelKey)}
              </span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}
