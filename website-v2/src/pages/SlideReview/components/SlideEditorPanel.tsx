import { useId } from "react"
import { useTranslation } from "react-i18next"
import { Minus, Plus } from "@/components/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { normalizeLayout } from "@/constants/slideLayouts"
import { cn } from "@/lib/utils"
import type { Slide } from "@/types/models/slide-deck.model"
import { LayoutPicker } from "./LayoutPicker"
import { SlidePreview } from "./SlidePreview"

interface Props {
  slide: Slide
  index: number
  onChange: (change: Partial<Slide>) => void
  /** Hide the heading when the parent (the mobile Sheet) shows its own. */
  hideHeading?: boolean
  className?: string
}

const sectionLabel = "text-xs font-bold tracking-wide text-muted-foreground uppercase"

/** "Chỉnh sửa slide N": live preview, layout, title, bullets and presenter notes. */
export function SlideEditorPanel({ slide, index, onChange, hideHeading, className }: Props) {
  const { t } = useTranslation()
  const id = useId()

  const setBullet = (i: number, value: string) => onChange({ bullets: slide.bullets.map((b, j) => (j === i ? value : b)) })
  const removeBullet = (i: number) => onChange({ bullets: slide.bullets.filter((_, j) => j !== i) })
  const addBullet = () => onChange({ bullets: [...slide.bullets, ""] })

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {!hideHeading && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold tracking-tight">{t("slideReview.editTitle", { number: index + 1 })}</h2>
          <Badge variant="generating">{t("slideReview.live")}</Badge>
        </div>
      )}

      <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl ring-1 ring-border">
        <SlidePreview slide={slide} size="lg" />
      </div>

      <div className="flex flex-col gap-2">
        <span id={`${id}-layout`} className={sectionLabel}>
          {t("slideReview.layout")}
        </span>
        <LayoutPicker value={normalizeLayout(slide.layout)} onChange={(layout) => onChange({ layout })} labelId={`${id}-layout`} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-title`} className={sectionLabel}>
          {t("slideReview.titleLabel")}
        </Label>
        <Input
          id={`${id}-title`}
          value={slide.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={t("slideReview.titlePlaceholder")}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span id={`${id}-bullets`} className={sectionLabel}>
          {t("slideReview.bullets")}
        </span>
        <ul aria-labelledby={`${id}-bullets`} className="flex flex-col gap-2">
          {slide.bullets.map((bullet, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <Input
                value={bullet}
                onChange={(e) => setBullet(i, e.target.value)}
                placeholder={t("slideReview.bulletPlaceholder")}
                aria-label={`${t("slideReview.bullets")} ${i + 1}`}
                className="min-w-0 flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeBullet(i)}
                aria-label={t("slideReview.removeBullet", { number: i + 1 })}
                className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
              >
                <Minus aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" onClick={addBullet} className="-ml-2 self-start text-primary">
          <Plus aria-hidden />
          {t("slideReview.addBullet")}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-notes`} className={sectionLabel}>
          {t("slides.notes")}
        </Label>
        <Textarea
          id={`${id}-notes`}
          value={slide.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder={t("slideReview.notesPlaceholder")}
          className="min-h-24 rounded-2xl"
        />
      </div>
    </div>
  )
}
