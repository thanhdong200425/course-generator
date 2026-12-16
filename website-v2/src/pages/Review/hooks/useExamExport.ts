import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { formQuestionsToExam } from "@/helpers/question"
import type { QuestionFormField } from "@/types/models/review-form.model"

export type ExportFormat = "pdf" | "docx"

export interface ExportJob {
  format: ExportFormat
  title: string
  /** A copy of the questions when the teacher pressed "Export". */
  questions: QuestionFormField[]
}

/**
 * Export flow: pick a format → the title dialog opens → run the export.
 *
 * - DOCX is built from data only.
 * - PDF needs DOM: the page renders <ExamExportSheet> off-screen while `job.format === "pdf"`,
 *   and this effect runs after that render, so the sheet is in the DOM when html2canvas reads it.
 * - The export code (docx, jsPDF, html2canvas) is loaded only on the first export.
 */
export function useExamExport(getQuestions: () => QuestionFormField[]) {
  const { t } = useTranslation()
  const [format, setFormat] = useState<ExportFormat | null>(null)
  const [job, setJob] = useState<ExportJob | null>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!job) return
    let cancelled = false
    ;(async () => {
      try {
        const exam = formQuestionsToExam(job.title, job.questions)
        const utils = await import("@/utils/exportUtils")
        if (job.format === "docx") {
          await utils.exportExamModelToDocx(exam)
        } else {
          const sheet = sheetRef.current
          const header = sheet?.querySelector<HTMLElement>("[data-export-header]") ?? null
          const cards = sheet ? Array.from(sheet.querySelectorAll<HTMLElement>("[data-export-card]")) : []
          await utils.exportExamCardsToPdf(exam, header, cards)
        }
      } catch (err) {
        console.error(`Export to ${job.format} failed:`, err)
        toast.error(t("review.exportFailed"), { description: t("review.exportTryAgain") })
      } finally {
        if (!cancelled) {
          setJob(null)
          setFormat(null)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [job, t])

  return {
    /** The format whose title dialog is open, or null. */
    format,
    job,
    isExporting: job !== null,
    sheetRef,
    choose: (next: ExportFormat) => setFormat(next),
    cancel: () => {
      if (!job) setFormat(null)
    },
    start: (title: string) => {
      if (!format || job) return
      setJob({ format, title, questions: getQuestions() })
    },
  }
}
