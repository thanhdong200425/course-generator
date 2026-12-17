import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Pencil, Share } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { staggerList } from "@/lib/motion"
import type { Exam } from "@/types/models/exam.model"
import { ExamExportSheet } from "@/pages/Review/components/ExamExportSheet"
import { buildFormQuestions, filterAndSort, sortedItems, type DifficultyFilterValue, type DifficultySort } from "../exam-detail-utils"
import { useExamDetailExport } from "../hooks/useExamDetailExport"
import { ExamHero } from "./ExamHero"
import { ExamViewToolbar } from "./ExamViewToolbar"
import { ReadOnlyQuestionCard } from "./ReadOnlyQuestionCard"

interface Props {
  exam: Exam
  onEdit: () => void
  onShare: () => void
}

/** View mode (the default): the hero, the filter / sort / export toolbar, and the read-only questions. */
export function ExamViewer({ exam, onEdit, onShare }: Props) {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<DifficultyFilterValue>("all")
  const [sort, setSort] = useState<DifficultySort>("original")
  const { job, isExporting, sheetRef, start } = useExamDetailExport(exam)

  const numbered = useMemo(() => sortedItems(exam).map((it, i) => ({ number: i + 1, question: it.question })), [exam])
  const visible = useMemo(() => filterAndSort(numbered, filter, sort), [numbered, filter, sort])

  const total = numbered.length || exam.totalQuestions
  const easy = numbered.filter(({ question }) => question.difficulty === "EASY").length
  const medium = numbered.filter(({ question }) => question.difficulty === "MEDIUM").length
  const hard = numbered.filter(({ question }) => question.difficulty === "HARD").length

  return (
    <>
      <ExamHero
        title={<h1 className="text-2xl leading-snug font-extrabold tracking-tight text-balance md:text-3xl">{exam.title}</h1>}
        count={total}
        createdAt={exam.createdAt}
        counts={{ easy, medium, hard }}
        actions={
          <>
            <Button onClick={onEdit}>
              <Pencil aria-hidden />
              {t("examDetail.editExam")}
            </Button>
            <Button variant="outline" onClick={onShare}>
              <Share aria-hidden />
              {t("examDetail.share")}
            </Button>
          </>
        }
      />

      <ExamViewToolbar
        filter={filter}
        counts={{ all: total, easy, medium, hard }}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
        isExporting={isExporting}
        canExport={numbered.length > 0}
        onExport={start}
      />

      {visible.length === 0 ? (
        <p className="rounded-xl bg-card px-6 py-12 text-center text-muted-foreground shadow-card dark:ring-1 dark:ring-border">
          {numbered.length === 0 ? t("examDetail.noQuestionsAvailable") : t("examDetail.noQuestionsMatch")}
        </p>
      ) : (
        // key: a new filter or sort plays the stagger again.
        <motion.ul key={`${filter}-${sort}`} variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-5">
          {visible.map(({ number, question }) => (
            <ReadOnlyQuestionCard key={question.id} number={number} question={question} />
          ))}
        </motion.ul>
      )}

      {job?.format === "pdf" && <ExamExportSheet ref={sheetRef} title={job.exam.title} questions={buildFormQuestions(job.exam)} />}
    </>
  )
}
