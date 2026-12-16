import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface BrandMarkProps {
  /** Hide the tagline (for example in the collapsed sidebar). */
  compact?: boolean
  /** "hero" = white text for the colored hero panel. */
  tone?: "default" | "hero"
  className?: string
}

export function BrandMark({ compact = false, tone = "default", className }: BrandMarkProps) {
  const { t } = useTranslation()
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card shadow-card">
        <img src="/favicon-48.png" alt="" className="size-6 object-contain" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span
            className={cn(
              "block truncate text-base leading-tight font-extrabold tracking-tight",
              tone === "hero" ? "text-hero-foreground" : "text-foreground",
            )}
          >
            {t("brand.name")}
          </span>
          <span
            className={cn(
              "block truncate text-xs font-semibold",
              tone === "hero" ? "text-hero-muted" : "text-muted-foreground",
            )}
          >
            {t("brand.tagline")}
          </span>
        </span>
      )}
    </div>
  )
}
