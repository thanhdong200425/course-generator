import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { Check, Loader2 } from "@/components/icons"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * 4 sub-steps under the ring. The backend sends only one progress number,
 * so each step is "done" when progress passes its threshold.
 */
const STEPS = [
  { key: "read", from: 0, until: 25 },
  { key: "find", from: 25, until: 50 },
  { key: "write", from: 50, until: 85 },
  { key: "check", from: 85, until: 100 },
] as const

export function GenerationSteps({ progress, kind }: { progress: number; kind: "exam" | "slide" }) {
  const { t } = useTranslation()

  return (
    <ul className="flex w-full flex-col gap-1.5">
      {STEPS.map((step) => {
        const done = progress >= step.until
        const active = !done && progress >= step.from
        return (
          <li
            key={step.key}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              active ? "bg-accent text-accent-foreground" : done ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <span className="grid size-6 shrink-0 place-items-center">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.span
                    key="done"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={POP}
                    className="grid size-6 place-items-center rounded-full bg-success text-primary-foreground"
                  >
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </motion.span>
                ) : active ? (
                  <Loader2 key="active" className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
                ) : (
                  <span key="todo" className="size-2.5 rounded-full bg-border" />
                )}
              </AnimatePresence>
            </span>
            {t(`generating.v2.steps.${kind === "slide" && step.key === "write" ? "writeSlides" : step.key}`)}
          </li>
        )
      })}
    </ul>
  )
}
