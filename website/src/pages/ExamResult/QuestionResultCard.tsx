import React from "react";
import { useTranslation } from "react-i18next";
import { AnswerResultRow } from "./AnswerResultRow";
import type { QuestionResult } from "./examResult.types";
import type { AnswerKey } from "../TakeExam/takeExam.types";

interface QuestionResultCardProps {
  question: QuestionResult;
  showExplanation: boolean;
}

const OPTION_KEYS: Record<AnswerKey, keyof QuestionResult> = {
  A: "optionA",
  B: "optionB",
  C: "optionC",
  D: "optionD",
};

const STATUS_CONFIG = {
  correct: {
    badgeBg: "rgba(40,167,69,0.1)",
    badgeColor: "#1E8A3B",
    numberBg: "rgba(40,167,69,0.12)",
    numberColor: "#28A745",
  },
  incorrect: {
    badgeBg: "rgba(220,53,69,0.1)",
    badgeColor: "#B91C1C",
    numberBg: "rgba(220,53,69,0.1)",
    numberColor: "#DC3545",
  },
  unanswered: {
    badgeBg: "rgba(107,113,128,0.1)",
    badgeColor: "#5C6070",
    numberBg: "rgba(107,113,128,0.12)",
    numberColor: "#6B7180",
  },
};

const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="7" cy="7" r="6" stroke="#0056D2" strokeWidth="1.3" />
    <path d="M7 6.5V10M7 4.5v.5" stroke="#0056D2" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

function getOptionText(question: QuestionResult, key: AnswerKey): string {
  return question[OPTION_KEYS[key]] as string;
}

export const QuestionResultCard: React.FC<QuestionResultCardProps> = ({
  question,
  showExplanation,
}) => {
  const { t } = useTranslation();
  const status = STATUS_CONFIG[question.status];

  return (
    <article
      className="bg-white rounded-2xl p-5"
      style={{
        border: "1px solid #E4E8EF",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <span
          className="flex-shrink-0 w-[32px] h-[32px] rounded-lg flex items-center justify-center text-[13px] font-bold"
          style={{ background: status.numberBg, color: status.numberColor }}
        >
          {question.number}
        </span>
        <p
          className="flex-1 text-[15px] font-semibold text-[#1A1D23] leading-[1.45] pt-0.5"
          style={{ letterSpacing: "-0.15px" }}
        >
          {question.stem}
        </p>
        <span
          className="flex-shrink-0 text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-md uppercase"
          style={{ background: status.badgeBg, color: status.badgeColor }}
        >
          {t(`examResult.question.status.${question.status}`)}
        </span>
      </div>

      {/* Answers */}
      <div className="flex flex-col gap-2 mb-3">
        {question.status === "incorrect" && question.selectedAnswer && (
          <AnswerResultRow
            letter={question.selectedAnswer}
            text={getOptionText(question, question.selectedAnswer)}
            variant="incorrect"
          />
        )}
        {(question.status === "incorrect" || question.status === "unanswered") && question.correctAnswer && (
          <AnswerResultRow
            letter={question.correctAnswer}
            text={getOptionText(question, question.correctAnswer)}
            variant="correctAnswer"
          />
        )}
        {question.status === "correct" && question.selectedAnswer && (
          <AnswerResultRow
            letter={question.selectedAnswer}
            text={getOptionText(question, question.selectedAnswer)}
            variant="correct"
          />
        )}
      </div>

      {/* AI explanation */}
      {showExplanation && question.explanation && (
        <div
          className="rounded-xl px-4 py-3.5"
          style={{
            background: "rgba(0,86,210,0.05)",
            border: "1px solid rgba(0,86,210,0.15)",
          }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <InfoIcon />
            <span
              className="text-[10px] font-bold tracking-widest uppercase"
              style={{ color: "#0056D2", letterSpacing: "0.08em" }}
            >
              {t("examResult.question.aiExplanation")}
            </span>
          </div>
          <p className="text-[13px] text-[#3D4150] leading-[1.55]">{question.explanation}</p>
        </div>
      )}
    </article>
  );
};
