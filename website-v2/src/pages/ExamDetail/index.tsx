import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useExamByIdQuery } from "@/services/exam.service"
import { ExamDetailError, ExamDetailSkeleton } from "./components/ExamDetailStates"
import { ExamEditor } from "./components/ExamEditor"
import { ExamViewer } from "./components/ExamViewer"
import { ShareExamDialog } from "./components/ShareExamDialog"

/**
 * Exam detail (`/exams/:id`): one saved exam.
 * View mode by default (filter, sort, export, share). "Chỉnh sửa đề thi" opens edit mode (the Review editor + save).
 */
export default function ExamDetail() {
  const { t } = useTranslation()
  const { id = "" } = useParams<{ id: string }>()
  const { data: exam, isLoading, isError, error, refetch, isRefetching } = useExamByIdQuery(id)
  const [isEditing, setIsEditing] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <Button variant="ghost" size="sm" asChild className="-ml-3 self-start">
        <Link to="/generated-exams">
          <ArrowLeft aria-hidden />
          {t("examDetail.breadcrumb")}
        </Link>
      </Button>

      {isLoading ? (
        <ExamDetailSkeleton />
      ) : isError || !exam ? (
        <ExamDetailError
          message={isError ? (error?.message ?? t("examDetail.unknownError")) : null}
          onRetry={isError ? () => refetch() : undefined}
          isRetrying={isRefetching}
        />
      ) : (
        <>
          {isEditing ? (
            // key: a fresh form for every edit session.
            <ExamEditor key={exam.id} exam={exam} onDone={() => setIsEditing(false)} />
          ) : (
            <ExamViewer exam={exam} onEdit={() => setIsEditing(true)} onShare={() => setShareOpen(true)} />
          )}
          <ShareExamDialog open={shareOpen} onOpenChange={setShareOpen} examId={exam.id} examTitle={exam.title} />
        </>
      )}
    </div>
  )
}
