import { useTranslation } from "react-i18next"
import { ChevronDown, Download, FileText, FileType, Loader2, Save } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { ExportFormat } from "../hooks/useExamExport"

interface Props {
  count: number
  isExporting: boolean
  onExport: (format: ExportFormat) => void
  onSave: () => void
}

/**
 * Sticky bar at the bottom of the page: "Xuất file" (PDF / DOCX) and the main "Lưu đề thi".
 * Glass is allowed here: the bar floats over the scrolling question list (DESIGN.md → Glass).
 */
export function ReviewActionBar({ count, isExporting, onExport, onSave }: Props) {
  const { t } = useTranslation()

  return (
    <div className="sticky bottom-4 z-30 mt-2">
      <div className="flex items-center gap-3 rounded-full bg-background/80 py-2 pr-2 pl-5 shadow-float ring-1 ring-border backdrop-blur-md">
        <p className="mr-auto hidden text-sm font-bold text-muted-foreground sm:block">{t("review.v2.barCount", { count })}</p>

        {/* modal={false}: a menu item opens a dialog. A modal menu can leave "pointer-events: none" on <body> then. */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={isExporting} className="ml-auto sm:ml-0">
              {isExporting ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
              {isExporting ? t("review.exporting") : t("review.v2.exportFile")}
              <ChevronDown aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" sideOffset={8} className="w-auto min-w-56 rounded-2xl p-1.5">
            <DropdownMenuItem onSelect={() => onExport("pdf")} className="min-h-11 rounded-xl px-3">
              <FileText aria-hidden />
              {t("review.exportPdf")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport("docx")} className="min-h-11 rounded-xl px-3">
              <FileType aria-hidden />
              {t("review.exportDocx")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={onSave}>
          <Save aria-hidden />
          {t("review.saveExam")}
        </Button>
      </div>
    </div>
  )
}
