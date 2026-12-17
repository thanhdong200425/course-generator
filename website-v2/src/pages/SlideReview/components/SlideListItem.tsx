import { forwardRef } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Copy, Pencil, Trash2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { normalizeLayout } from "@/constants/slideLayouts"
import { SPRING, fadeUpItem } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { EditableSlide } from "../slide-review-utils"
import { SlidePreview } from "./SlidePreview"

interface Props {
  slide: EditableSlide
  index: number
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onDuplicate: () => void
  onRemove: () => void
}

/**
 * One slide row on the left: thumbnail, number, layout, title, bullet summary, and actions.
 * The selected row gets a blue frame that slides between rows (`layoutId`).
 * forwardRef: AnimatePresence "popLayout" needs a ref on the exiting item.
 */
export const SlideListItem = forwardRef<HTMLLIElement, Props>(function SlideListItem(
  { slide, index, selected, onSelect, onEdit, onDuplicate, onRemove },
  ref,
) {
  const { t } = useTranslation()
  const number = index + 1
  const summary = slide.bullets.filter((b) => b.trim().length > 0).join(" · ")

  return (
    <motion.li
      ref={ref}
      layout="position"
      variants={fadeUpItem}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
      className="relative flex items-center gap-2 rounded-xl bg-card p-3 shadow-card sm:gap-3 dark:ring-1 dark:ring-border"
    >
      {selected && (
        <motion.span
          layoutId="slide-review-selected"
          transition={SPRING}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl bg-accent/40 ring-2 ring-primary"
        />
      )}

      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl p-1 text-left outline-none transition-transform duration-200 ease-spring focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] sm:gap-4"
      >
        <span className="w-24 shrink-0 overflow-hidden rounded-lg ring-1 ring-border sm:w-[132px]">
          <SlidePreview slide={slide} size="sm" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-primary tabular-nums">{String(number).padStart(2, "0")}</span>
            <span className="truncate text-xs font-bold tracking-wide text-muted-foreground uppercase">
              {t(`slides.layout.${normalizeLayout(slide.layout)}`)}
            </span>
          </span>
          <span className="truncate font-bold">{slide.title.trim() || t("slides.untitledSlide")}</span>
          {summary && <span className="line-clamp-2 text-sm text-muted-foreground">{summary}</span>}
        </span>
      </button>

      <div className="relative flex shrink-0 flex-col gap-0.5">
        <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={t("slideReview.edit", { number })}>
          <Pencil aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onDuplicate} aria-label={t("slideReview.duplicate", { number })}>
          <Copy aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          aria-label={t("slideReview.remove", { number })}
          className={cn("hover:bg-destructive-soft hover:text-destructive")}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </motion.li>
  )
})
