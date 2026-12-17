import { useTranslation } from "react-i18next"
import { ArrowUpDown, ChevronDown, Download, FileText, FileType, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { DifficultyFilterValue, DifficultySort } from "../exam-detail-utils"
import type { ExportFormat } from "../hooks/useExamDetailExport"
import { DifficultyFilter } from "./DifficultyFilter"

interface Props {
  filter: DifficultyFilterValue
  counts: Record<DifficultyFilterValue, number>
  onFilterChange: (value: DifficultyFilterValue) => void
  sort: DifficultySort
  onSortChange: (value: DifficultySort) => void
  isExporting: boolean
  canExport: boolean
  onExport: (format: ExportFormat) => void
}

const SORTS: { value: DifficultySort; labelKey: string }[] = [
  { value: "original", labelKey: "examDetail.v2.sortOriginal" },
  { value: "asc", labelKey: "examDetail.sortEasyToHard" },
  { value: "desc", labelKey: "examDetail.sortHardToEasy" },
]

const isSort = (value: string): value is DifficultySort => SORTS.some((s) => s.value === value)

/** View mode toolbar: difficulty filter, sort menu, export menu. */
export function ExamViewToolbar({ filter, counts, onFilterChange, sort, onSortChange, isExporting, canExport, onExport }: Props) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <DifficultyFilter value={filter} counts={counts} onChange={onFilterChange} />

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-11">
              <ArrowUpDown aria-hidden />
              {t("examDetail.sort")}
              <ChevronDown aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-auto min-w-56 rounded-2xl p-1.5">
            <DropdownMenuRadioGroup value={sort} onValueChange={(value) => isSort(value) && onSortChange(value)}>
              {SORTS.map((s) => (
                <DropdownMenuRadioItem key={s.value} value={s.value} className="min-h-11 rounded-xl px-3">
                  {t(s.labelKey)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-11" disabled={isExporting || !canExport}>
              {isExporting ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
              {isExporting ? t("examDetail.exporting") : t("examDetail.export")}
              <ChevronDown aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-auto min-w-56 rounded-2xl p-1.5">
            <DropdownMenuItem onSelect={() => onExport("pdf")} className="min-h-11 rounded-xl px-3">
              <FileText aria-hidden />
              {t("examDetail.exportPdf")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport("docx")} className="min-h-11 rounded-xl px-3">
              <FileType aria-hidden />
              {t("examDetail.exportDocx")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
