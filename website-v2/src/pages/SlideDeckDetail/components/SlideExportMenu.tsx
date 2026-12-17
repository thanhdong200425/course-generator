import { useTranslation } from "react-i18next"
import { ChevronDown, Download, FileText, Loader2, Presentation } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { SlideExportFormat } from "../hooks/useSlideExport"

interface Props {
  exporting: SlideExportFormat | null
  onExport: (format: SlideExportFormat) => void
  /** "top" when the button sits in a bar at the bottom of the screen. */
  side?: "top" | "bottom"
  disabled?: boolean
  className?: string
}

/** "Xuất file" dropdown: PowerPoint (.pptx) or PDF. Shows a spinner while a file is built. */
export function SlideExportMenu({ exporting, onExport, side = "bottom", disabled, className }: Props) {
  const { t } = useTranslation()
  const busy = exporting !== null

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={busy || disabled} className={className}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
          {busy ? t("slides.exporting") : t("slides.export")}
          <ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={side} sideOffset={8} className="w-auto min-w-56 rounded-2xl p-1.5">
        <DropdownMenuItem onSelect={() => onExport("pptx")} className="min-h-11 rounded-xl px-3">
          <Presentation aria-hidden />
          {t("slides.exportPptx")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onExport("pdf")} className="min-h-11 rounded-xl px-3">
          <FileText aria-hidden />
          {t("slides.exportPdf")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
