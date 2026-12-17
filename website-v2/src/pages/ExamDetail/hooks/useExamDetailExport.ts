import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import type { Exam } from "@/types/models/exam.model"
import { sortedItems } from "../exam-detail-utils"

export type ExportFormat = "pdf" | "docx"

interface ExportJob {
  format: ExportFormat
  /** A copy of the exam when the teacher pressed "Export" (items in the saved order). */
  exam: Exam
}

/**
 * Export the saved exam as PDF or DOCX, with the exam title as the file name (like the old page).
 *
 * - DOCX is built from data only.
 * - PDF needs DOM: the page renders the Review <ExamExportSheet> off-screen while `job.format === "pdf"`.
 *   This effect runs after that render, so html2canvas finds the sheet.
 * - The export code (docx, jsPDF, html2canvas) loads only on the first export.
 */
export function useExamDetailExport(exam: Exam) {
  const { t } = useTranslation()
  const [job, setJob] = useState<ExportJob | null>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!job) return
    let cancelled = false
    ;(async () => {
      try {
        const utils = await import("@/utils/exportUtils")
        if (job.format === "docx") {
          await utils.exportExamModelToDocx(job.exam)
        } else {
          const sheet = sheetRef.current
          const header = sheet?.querySelector<HTMLElement>("[data-export-header]") ?? null
          const cards = sheet ? Array.from(sheet.querySelectorAll<HTMLElement>("[data-export-card]")) : []
          await utils.exportExamCardsToPdf(job.exam, header, cards)
        }
      } catch (err) {
        console.error(`Export to ${job.format} failed:`, err)
        toast.error(t("examDetail.toast.exportFailed"), { description: t("examDetail.toast.tryAgainLater") })
      } finally {
        if (!cancelled) setJob(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [job, t])

  return {
    job,
    isExporting: job !== null,
    sheetRef,
    start: (format: ExportFormat) => {
      if (job) return
      setJob({ format, exam: { ...exam, examItems: sortedItems(exam) } })
    },
  }
}
