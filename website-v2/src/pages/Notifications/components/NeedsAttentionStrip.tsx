import { useId } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, TriangleAlert } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { SOFT_SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ActivityItem } from "@/types/models/notification.model"
import { ACTIVITY_TYPE_STYLE, TONE_TILE, attentionTone, type Tone } from "../activity-tones"

/** Thin bar on the left of a row: the severity color. */
const TONE_BAR: Record<Tone, string> = {
  destructive: "bg-destructive",
  warning: "bg-warning",
  primary: "bg-primary",
  success: "bg-success",
  neutral: "bg-muted-foreground",
}

/** "Cần chú ý": items that need the teacher (failed jobs, reviews, credit limits). Each has an action button. */
export function NeedsAttentionStrip({ items }: { items: ActivityItem[] }) {
  const { t } = useTranslation()
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 rounded-xl bg-warning-soft p-4 sm:p-5">
      <h2 id={headingId} className="flex items-center gap-2 px-1 text-sm font-extrabold text-warning">
        <TriangleAlert className="size-4" aria-hidden />
        {t("notifications.needsAttention.title")}
        {items.length > 0 && (
          <span className="rounded-full bg-card px-2 py-0.5 text-xs tabular-nums">{t("notifications.v2.attentionCount", { count: items.length })}</span>
        )}
      </h2>

      {items.length === 0 ? (
        <p className="flex items-center gap-2 rounded-2xl bg-card px-4 py-3 text-sm text-muted-foreground">
          <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
          {t("notifications.needsAttention.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const tone = attentionTone(item.type)
              const Icon = ACTIVITY_TYPE_STYLE[item.type]?.icon ?? TriangleAlert
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={SOFT_SPRING}
                  className="relative flex flex-wrap items-center gap-3 overflow-hidden rounded-2xl bg-card py-3 pr-3 pl-5 shadow-card dark:ring-1 dark:ring-border"
                >
                  <span className={cn("absolute inset-y-3 left-0 w-1 rounded-r-full", TONE_BAR[tone])} aria-hidden />
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", TONE_TILE[tone])}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.body}</p>
                  </div>
                  {item.action && (
                    <Button asChild variant="outline" size="sm" className="ml-auto shrink-0">
                      <Link to={item.action.href}>{item.action.label}</Link>
                    </Button>
                  )}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}
