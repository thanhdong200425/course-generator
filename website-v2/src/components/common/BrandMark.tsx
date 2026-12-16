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
      {/* The app logo is its own blue tile (public/logo.svg), so it needs no card around it.
          On the blue hero panel a soft white outline keeps the tile shape visible. */}
      <img
        src="/logo.svg"
        alt=""
        className={cn("size-10 shrink-0 rounded-[10px]", tone === "hero" ? "ring-2 ring-white/45" : "shadow-card")}
      />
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
