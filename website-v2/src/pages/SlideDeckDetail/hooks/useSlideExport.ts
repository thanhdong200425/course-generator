import { useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import type { Slide } from "@/types/models/slide-deck.model"

export type SlideExportFormat = "pptx" | "pdf"

/**
 * Export a deck to PPTX or PDF, with a loading state and an error toast.
 * The export code (pptxgenjs, jsPDF) is loaded only on the first export, to keep it out of the main bundle.
 */
export function useSlideExport() {
  const { t } = useTranslation()
  const [exporting, setExporting] = useState<SlideExportFormat | null>(null)

  const run = async (format: SlideExportFormat, deck: { title: string; slides: Slide[] }) => {
    if (exporting) return
    setExporting(format)
    try {
      const utils = await import("@/utils/slideExportUtils")
      if (format === "pptx") await utils.exportSlidesToPptx(deck)
      else utils.exportSlidesToPdf(deck)
    } catch (err) {
      console.error(`Export to ${format} failed:`, err)
      toast.error(t("slides.exportFailed"), { description: t("slides.exportTryAgain") })
    } finally {
      setExporting(null)
    }
  }

  return { exporting, run }
}
