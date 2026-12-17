import { useTranslation } from "react-i18next"
import { normalizeLayout } from "@/constants/slideLayouts"
import { cn } from "@/lib/utils"
import type { Slide } from "@/types/models/slide-deck.model"

interface Props {
  slide: Pick<Slide, "title" | "bullets" | "layout">
  /** `sm` = list thumbnail, `lg` = the live preview in the editor. */
  size?: "sm" | "lg"
  className?: string
}

/**
 * Draws a slide by its layout. Inner sizes use `em`, so the same markup scales
 * from the small list thumbnail to the large editor preview.
 */
export function SlidePreview({ slide, size = "lg", className }: Props) {
  const { t } = useTranslation()
  const layout = normalizeLayout(slide.layout)
  const title = slide.title?.trim() || t("slides.untitledSlide")
  const bullets = (slide.bullets ?? []).filter((b) => b.trim().length > 0)

  const bulletList = (marker: "dot" | "square") => (
    <ul className="flex flex-col gap-[0.45em]">
      {bullets.map((b, i) => (
        <li key={i} className="flex items-start gap-[0.5em] text-[1em] leading-snug text-muted-foreground">
          <span className={cn("mt-[0.35em] size-[0.35em] shrink-0 bg-primary", marker === "dot" ? "rounded-full" : "rounded-[0.05em]")} />
          <span className="line-clamp-2">{b}</span>
        </li>
      ))}
    </ul>
  )

  const body = () => {
    switch (layout) {
      case "cover":
        return (
          <div className="flex h-full flex-col justify-center px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] text-[0.7em] font-bold tracking-[0.18em] text-primary uppercase">{t("slides.previewBrand")}</div>
            <div className="line-clamp-3 text-[1.9em] leading-[1.1] font-extrabold">{title}</div>
            {bullets[0] && <div className="mt-[0.6em] line-clamp-2 text-[1em] text-muted-foreground">{bullets[0]}</div>}
          </div>
        )
      case "agenda":
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] line-clamp-1 text-[1.3em] font-bold">{title}</div>
            {bulletList("square")}
          </div>
        )
      case "two-column":
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] line-clamp-1 text-[1.3em] font-bold">{title}</div>
            <div className="flex min-h-0 flex-1 gap-[0.9em]">
              <div className="flex-1">{bulletList("dot")}</div>
              {/* Image placeholder */}
              <div className="flex-1 rounded-[0.4em] bg-muted" />
            </div>
          </div>
        )
      case "quote":
        return (
          <div className="flex h-full flex-col justify-center border-l-[0.35em] border-primary px-[1.4em] py-[1.2em]">
            <div className="font-serif text-[2.4em] leading-[0.6] text-primary">&ldquo;</div>
            <div className="mt-[0.3em] line-clamp-4 text-[1.25em] leading-snug font-semibold">{title}</div>
            {bullets[0] && <div className="mt-[0.7em] line-clamp-1 text-[0.95em] text-muted-foreground">— {bullets[0]}</div>}
          </div>
        )
      case "big-stat":
        return (
          <div className="flex h-full flex-col items-center justify-center px-[1.2em] py-[1.2em] text-center">
            <div className="line-clamp-2 text-[2.6em] leading-none font-extrabold text-primary">{title}</div>
            {bullets[0] && <div className="mt-[0.6em] line-clamp-2 text-[0.95em] text-muted-foreground">{bullets[0]}</div>}
          </div>
        )
      case "bullets":
      default:
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] line-clamp-2 text-[1.3em] font-bold">{title}</div>
            {bulletList("dot")}
          </div>
        )
    }
  }

  return (
    <div
      aria-hidden
      className={cn(
        "aspect-video w-full overflow-hidden bg-card text-card-foreground",
        size === "sm" ? "text-[6px]" : "text-[13px]",
        className,
      )}
    >
      {body()}
    </div>
  )
}
