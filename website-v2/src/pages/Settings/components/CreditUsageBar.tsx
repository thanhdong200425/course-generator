import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Badge } from "@/components/ui/badge"
import { SOFT_SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { TeacherCreditSummary } from "@/types/models/teacher-settings.model"
import { getCreditStatus, type CreditStatus } from "@/utils/credit-status.utils"

const STATUS: Record<CreditStatus, { labelKey: string; badge: "ready" | "pending" | "failed"; fill: string }> = {
  ok: { labelKey: "settings.credits.status.ok", badge: "ready", fill: "bg-primary" },
  warning: { labelKey: "settings.credits.status.warning", badge: "pending", fill: "bg-progress" },
  blocked: { labelKey: "settings.credits.status.blocked", badge: "failed", fill: "bg-destructive" },
}

/** The first day of next month, in the app language (credits reset then). */
function nextResetDate(language: string): string {
  const now = new Date()
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric" }).format(next)
}

/** Credits used this month: a status badge, a bar that grows when it scrolls into view, and the reset date. */
export function CreditUsageBar({ credit }: { credit: TeacherCreditSummary }) {
  const { t, i18n } = useTranslation()
  const { used, quota, alertThresholdPct } = credit
  const pct = quota > 0 ? Math.min(100, Math.round((used / quota) * 100)) : 0
  const status = STATUS[getCreditStatus(used, quota, alertThresholdPct)]

  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-muted/60 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <p className="font-bold">{t("settings.credits.usageHeading")}</p>
          <p className="text-sm text-muted-foreground tabular-nums">{t("settings.credits.usageLine", { used, quota })}</p>
        </div>
        <Badge variant={status.badge}>{t(status.labelKey)}</Badge>
      </div>

      <div
        role="progressbar"
        aria-label={t("settings.credits.usageHeading")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-3.5 overflow-hidden rounded-full bg-background dark:bg-muted"
      >
        {/* scaleX, not width: reduce motion turns transform animations off, so the bar shows its end size at once. */}
        <motion.div
          className={cn("h-full origin-left rounded-full shadow-[inset_0_-3px_0_rgb(0_0_0/0.12)]", status.fill)}
          style={{ width: `${pct}%` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={SOFT_SPRING}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {t("settings.credits.footer", { threshold: alertThresholdPct, resetDate: nextResetDate(i18n.language) })}
      </p>
    </div>
  )
}
