import React from "react";
import { useTranslation } from "react-i18next";
import { Button, Card } from "@heroui/react";
import type { SessionSubmissionAnalytics } from "../../../types/dtos/exam-analytics.dto";
import { fmtTime, formatScore } from "../utils/score.utils";

interface Props {
  submission: SessionSubmissionAnalytics;
  onClose: () => void;
}

export const StudentBreakdownPanel: React.FC<Props> = ({
  submission,
  onClose,
}) => {
  const { t } = useTranslation();
  return (
  <Card className="overflow-hidden sticky top-20">
    <Card.Header className="px-5 py-4 border-b border-gray-100 flex flex-row items-start justify-between gap-3">
      <div>
        <p className="font-semibold text-gray-800 text-sm">{submission.studentName}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {submission.totalCorrect != null
            ? t("teacherAnalytics.breakdown.correctCount", {
                correct: submission.totalCorrect,
                total: submission.totalQuestions,
              })
            : t("teacherAnalytics.detail.submissions.inProgress")}
          {" · "}
          {formatScore(submission.score)}
          {" · "}
          {fmtTime(submission.timeSecs)}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        isIconOnly
        aria-label={t("teacherAnalytics.breakdown.close")}
        onPress={onClose}
        className="shrink-0 min-w-7 w-7 h-7 text-gray-400"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2 2l8 8M10 2L2 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </Button>
    </Card.Header>

    <Card.Content className="p-4 flex flex-col gap-2 max-h-[460px] overflow-y-auto">
      {!submission.submittedAt ? (
        <p className="text-xs text-gray-400 text-center py-6">
          {t("teacherAnalytics.breakdown.notSubmitted")}
        </p>
      ) : submission.answers.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">
          {t("teacherAnalytics.breakdown.noDetails")}
        </p>
      ) : (
        submission.answers.map((answer) => {
          const ok = answer.isCorrect;
          return (
            <div
              key={answer.orderIndex}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl border text-xs font-medium"
              style={{
                background: ok ? "#f0fdf4" : "#fef2f2",
                borderColor: ok ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)",
                color: ok ? "#15803d" : "#b91c1c",
              }}
            >
              <div
                className="w-5 h-5 rounded-md shrink-0 flex items-center justify-center"
                style={{ background: ok ? "#16a34a" : "#ef4444" }}
              >
                {ok ? (
                  <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                    <path
                      d="M1 3.5L3.5 6L8 1"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                    <path
                      d="M1 1l6 6M7 1L1 7"
                      stroke="white"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <span>
                {t("teacherAnalytics.questionShort", { n: answer.orderIndex })}
              </span>
              <span className="ml-auto opacity-70">
                {ok
                  ? t("teacherAnalytics.breakdown.correct")
                  : t("teacherAnalytics.breakdown.incorrect")}
              </span>
            </div>
          );
        })
      )}
    </Card.Content>
  </Card>
  );
};
