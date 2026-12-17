import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { fadeUpItem } from "@/lib/motion"
import type { Slide } from "@/types/models/slide-deck.model"

/** One slide of a saved deck, read only: number, title, bullets, presenter notes. */
export function SlideCard({ slide, index }: { slide: Slide; index: number }) {
  const { t } = useTranslation()
  const bullets = (slide.bullets ?? []).filter((b) => b.trim().length > 0)
  const notes = slide.notes?.trim()

  return (
    <motion.li variants={fadeUpItem} className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="flex items-start gap-3">
        <span
          className="grid size-9 shrink-0 place-items-center rounded-2xl bg-accent text-sm font-extrabold text-accent-foreground tabular-nums"
          aria-label={t("slideDeckDetail.v2.slideNumber", { number: index + 1 })}
        >
          {index + 1}
        </span>
        <h2 className="pt-1 text-lg leading-snug font-extrabold tracking-tight break-words">
          {slide.title?.trim() || t("slides.untitledSlide")}
        </h2>
      </div>

      {bullets.length > 0 && (
        <ul className="flex flex-col gap-2 pl-12">
          {bullets.map((bullet, i) => (
            <li key={i} className="flex gap-2.5 leading-relaxed">
              <span className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <span className="min-w-0 break-words">{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {notes && (
        <div className="ml-12 flex flex-col gap-1 rounded-2xl bg-muted px-4 py-3">
          <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">{t("slides.notes")}</p>
          <p className="text-sm whitespace-pre-line text-muted-foreground">{notes}</p>
        </div>
      )}
    </motion.li>
  )
}
