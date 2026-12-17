import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { Plus, RotateCw, X } from "@/components/icons"
import { LibraryEmpty } from "@/components/library/LibraryEmpty"
import { useLibraryView } from "@/components/library/use-library-view"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { Button } from "@/components/ui/button"
import { useExamsQuery } from "@/services/exam.service"
import { ExamGrid } from "./components/ExamGrid"
import { ExamList } from "./components/ExamList"
import { ExamsSkeleton } from "./components/ExamsSkeleton"
import { ExamsToolbar } from "./components/ExamsToolbar"
import { useExamFilters } from "./hooks/useExamFilters"

/**
 * Generated exams (`/generated-exams`): every saved exam of the teacher.
 * Search, subject filter, sort, and a grid / list layout (shared with the slide library).
 */
export default function GeneratedExams() {
  const { t } = useTranslation()
  const { reduced } = useMotionPreference()
  const [view, setView] = useLibraryView()
  const { data: exams = [], isLoading, isError, error, refetch, isRefetching } = useExamsQuery()
  const filters = useExamFilters(exams, t("generatedExams.v2.unknownSubject"))

  const renderContent = () => {
    if (isLoading) return <ExamsSkeleton view={view} />
    if (isError) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-12 text-center shadow-card dark:ring-1 dark:ring-border">
          <p className="text-muted-foreground">
            {t("generatedExams.loadError", { message: error?.message ?? t("generatedExams.unknownError") })}
          </p>
          <Button variant="outline" onClick={() => refetch()} disabled={isRefetching}>
            <RotateCw className={isRefetching ? "animate-spin" : undefined} aria-hidden />
            {t("generatedExams.v2.retry")}
          </Button>
        </div>
      )
    }
    if (exams.length === 0) {
      return (
        <LibraryEmpty
          title={t("generatedExams.v2.emptyTitle")}
          description={t("generatedExams.v2.emptyDescription")}
          action={
            <Button asChild className="mt-2">
              <Link to="/upload-hub">
                <Plus aria-hidden />
                {t("generatedExams.createNew")}
              </Link>
            </Button>
          }
        />
      )
    }
    if (filters.filtered.length === 0) {
      return (
        <LibraryEmpty
          title={t("generatedExams.emptyFiltered")}
          action={
            <Button variant="outline" onClick={filters.clearFilters} className="mt-2">
              <X aria-hidden />
              {t("generatedExams.v2.clearFilters")}
            </Button>
          }
        />
      )
    }
    return view === "grid" ? <ExamGrid exams={filters.filtered} /> : <ExamList exams={filters.filtered} />
  }

  return (
    <div className="mx-auto flex max-w-[1160px] flex-col gap-7 pt-4">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("generatedExams.title")}</h1>
          <p className="text-muted-foreground">{isLoading ? t("common.loading") : t("generatedExams.examCount", { count: exams.length })}</p>
        </div>
        <Button asChild>
          <Link to="/upload-hub">
            <Plus aria-hidden />
            {t("generatedExams.createNew")}
          </Link>
        </Button>
      </header>

      <ExamsToolbar
        search={filters.search}
        onSearchChange={filters.setSearch}
        subjects={filters.subjects}
        subject={filters.subject}
        onSubjectChange={filters.setSubject}
        sort={filters.sort}
        onSortChange={filters.setSort}
        view={view}
        onViewChange={setView}
      />

      {/* A short fade when the layout (or the state) changes. No fade with "Reduce motion". */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${view}-${isLoading ? "loading" : "ready"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.15 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
