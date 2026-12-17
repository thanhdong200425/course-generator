import { useTranslation } from "react-i18next"
import { Check, X } from "@/components/icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import type { SessionSubmissionAnalytics } from "@/types/dtos/exam-analytics.dto"
import { ScorePill } from "@/pages/Analytics/components/ScorePill"
import { formatDuration } from "@/pages/Analytics/score-utils"
import { initialsOf } from "../session-utils"

interface Props {
  submission: SessionSubmissionAnalytics | null
  /** "Câu N" numbers by question id, from buildQuestionNumbers. */
  questionNumbers: Map<string, number>
  onClose: () => void
}

/** One student's answers (right or wrong per question). A side sheet on desktop, a bottom sheet on mobile. */
export function StudentBreakdownSheet({ submission, questionNumbers, onClose }: Props) {
  const { t } = useTranslation()
  const isMobile = useIsMobile()

  return (
    <Sheet open={submission != null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={cn("gap-0 p-0", isMobile ? "max-h-[85dvh] rounded-t-4xl" : "w-full data-[side=right]:sm:max-w-md")}
      >
        {submission && (
          <>
            <SheetHeader className="flex-row items-center gap-3 border-b p-6 pr-14">
              <Avatar size="lg">
                <AvatarFallback className="bg-accent font-bold text-accent-foreground">{initialsOf(submission.studentName)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <SheetTitle className="truncate text-lg font-extrabold tracking-tight">{submission.studentName}</SheetTitle>
                <SheetDescription className="tabular-nums">
                  {submission.totalCorrect != null
                    ? t("teacherAnalytics.breakdown.correctCount", { correct: submission.totalCorrect, total: submission.totalQuestions })
                    : t("teacherAnalytics.detail.submissions.inProgress")}
                  {" · "}
                  {formatDuration(submission.timeSecs)}
                </SheetDescription>
              </div>
              <ScorePill score={submission.score} />
            </SheetHeader>

            <div className="flex flex-col gap-2 overflow-y-auto p-6">
              {!submission.submittedAt ? (
                <p className="py-6 text-center text-muted-foreground">{t("teacherAnalytics.breakdown.notSubmitted")}</p>
              ) : submission.answers.length === 0 ? (
                <p className="py-6 text-center text-muted-foreground">{t("teacherAnalytics.breakdown.noDetails")}</p>
              ) : (
                <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[...submission.answers]
                    .sort((a, b) => a.orderIndex - b.orderIndex)
                    .map((answer) => {
                      const Icon = answer.isCorrect ? Check : X
                      return (
                        <li
                          key={answer.orderIndex}
                          className={cn(
                            "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold",
                            answer.isCorrect ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
                          )}
                        >
                          <Icon className="size-4 shrink-0" aria-hidden />
                          <span>{t("teacherAnalytics.questionShort", { n: questionNumbers.get(answer.questionId) ?? answer.orderIndex })}</span>
                          <span className="ml-auto text-xs font-semibold">
                            {answer.isCorrect ? t("teacherAnalytics.breakdown.correct") : t("teacherAnalytics.breakdown.incorrect")}
                          </span>
                        </li>
                      )
                    })}
                </ol>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
