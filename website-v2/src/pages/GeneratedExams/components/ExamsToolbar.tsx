import { useTranslation } from "react-i18next"
import { LibrarySearch } from "@/components/library/LibrarySearch"
import { LibraryViewToggle } from "@/components/library/LibraryViewToggle"
import type { LibraryView } from "@/components/library/use-library-view"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EXAM_SORT_OPTIONS } from "@/helpers/exam"
import { ALL_SUBJECTS, NO_SUBJECT, type ExamSort } from "../hooks/useExamFilters"

interface Props {
  search: string
  onSearchChange: (value: string) => void
  subjects: string[]
  subject: string
  onSubjectChange: (value: string) => void
  sort: ExamSort
  onSortChange: (value: ExamSort) => void
  view: LibraryView
  onViewChange: (view: LibraryView) => void
}

const isExamSort = (value: string): value is ExamSort => EXAM_SORT_OPTIONS.some((o) => o.value === value)

/** Search, subject filter, sort and the grid / list toggle. */
export function ExamsToolbar({ search, onSearchChange, subjects, subject, onSubjectChange, sort, onSortChange, view, onViewChange }: Props) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <LibrarySearch value={search} onChange={onSearchChange} placeholder={t("generatedExams.searchPlaceholder")} />

      <Select value={subject} onValueChange={onSubjectChange}>
        <SelectTrigger aria-label={t("generatedExams.filterBySubject")} className="max-w-60 rounded-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          <SelectItem value={ALL_SUBJECTS} className="min-h-11 rounded-xl pl-3">
            {t("generatedExams.allSubjects")}
          </SelectItem>
          {subjects.map((key) => (
            <SelectItem key={key} value={key} className="min-h-11 rounded-xl pl-3">
              {key === NO_SUBJECT ? t("generatedExams.v2.unknownSubject") : key}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-3 sm:ml-auto">
        <Select value={sort} onValueChange={(value) => isExamSort(value) && onSortChange(value)}>
          <SelectTrigger aria-label={t("generatedExams.sortBy")} className="rounded-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {EXAM_SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value} className="min-h-11 rounded-xl pl-3">
                {t(`generatedExams.sort.${option.value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <LibraryViewToggle value={view} onChange={onViewChange} />
      </div>
    </div>
  )
}
