import { useTranslation } from "react-i18next"
import { Save } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { SlideExportMenu } from "@/pages/SlideDeckDetail/components/SlideExportMenu"
import type { SlideExportFormat } from "@/pages/SlideDeckDetail/hooks/useSlideExport"

interface Props {
  count: number
  exporting: SlideExportFormat | null
  onExport: (format: SlideExportFormat) => void
  onSave: () => void
}

/**
 * Sticky bar at the bottom of the page: "Xuất file" (PPTX / PDF) and the main "Lưu bộ slide".
 * Glass is allowed here: the bar floats over the scrolling slide list (DESIGN.md → Glass).
 */
export function SlideReviewActionBar({ count, exporting, onExport, onSave }: Props) {
  const { t } = useTranslation()
  const empty = count === 0

  return (
    <div className="sticky bottom-4 z-30 mt-2">
      <div className="flex items-center gap-3 rounded-full bg-background/80 py-2 pr-2 pl-5 shadow-float ring-1 ring-border backdrop-blur-md">
        <p className="mr-auto hidden text-sm font-bold text-muted-foreground sm:block">{t("slideReview.barCount", { count })}</p>
        <SlideExportMenu exporting={exporting} onExport={onExport} side="top" disabled={empty} className="ml-auto sm:ml-0" />
        <Button onClick={onSave} disabled={empty}>
          <Save aria-hidden />
          {t("slideReview.save")}
        </Button>
      </div>
    </div>
  )
}
