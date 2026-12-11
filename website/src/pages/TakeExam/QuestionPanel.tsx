import React from "react";
import { Button } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { AnswerOption } from "./AnswerOption";
import type { AnswerKey, TakeExamQuestion } from "./takeExam.types";

interface QuestionPanelProps {
  question: TakeExamQuestion;
  questionNumber: number;
  total: number;
  selectedAnswer: AnswerKey | undefined;
  isFlagged: boolean;
  isFirst: boolean;
  isLast: boolean;
  onSelectAnswer: (key: AnswerKey) => void;
  onToggleFlag: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const FlagIcon = ({ filled }: { filled: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M2.5 2v10M2.5 2.5h8l-2.5 3 2.5 3H2.5"
      stroke={filled ? "#F59E0B" : "currentColor"}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={filled ? "rgba(245,158,11,0.15)" : "none"}
    />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const OPTIONS: AnswerKey[] = ["A", "B", "C", "D"];
const OPTION_KEYS: Record<AnswerKey, keyof TakeExamQuestion> = {
  A: "optionA",
  B: "optionB",
  C: "optionC",
  D: "optionD",
};

export const QuestionPanel: React.FC<QuestionPanelProps> = ({
  question,
  questionNumber,
  total,
  selectedAnswer,
  isFlagged,
  isFirst,
  isLast,
  onSelectAnswer,
  onToggleFlag,
  onPrev,
  onNext,
}) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="flex-1 px-10 py-8 max-w-[820px] w-full mx-auto">
        {/* Top row: question badge + flag */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div
              className="w-[32px] h-[32px] rounded-lg flex items-center justify-center text-[14px] font-bold text-white flex-shrink-0"
              style={{ background: "#0056D2" }}
            >
              {questionNumber}
            </div>
            <span className="text-[14px] font-medium text-[#9295A0] uppercase tracking-wide">
              {t("takeExam.questionProgress", { total })}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onPress={onToggleFlag}
            aria-pressed={isFlagged}
            className="h-[32px] px-3 text-[12.5px] font-medium rounded-lg gap-1.5"
            style={{
              border: isFlagged ? "1px solid rgba(245,158,11,0.5)" : "1px solid #D8DAE0",
              background: isFlagged ? "rgba(245,158,11,0.07)" : "#fff",
              color: isFlagged ? "#B45309" : "#6B7180",
            }}
          >
            <FlagIcon filled={isFlagged} />
            {t("takeExam.flag")}
          </Button>
        </div>

        {/* Question stem */}
        <p
          className="text-[18px] font-semibold text-[#1A1D23] leading-[1.5] mb-8"
          style={{ letterSpacing: "-0.2px" }}
        >
          {question.stem}
        </p>

        {/* Answer options */}
        <div className="flex flex-col gap-3">
          {OPTIONS.map((key) => (
            <AnswerOption
              key={key}
              letter={key}
              text={question[OPTION_KEYS[key]] as string}
              selected={selectedAnswer === key}
              onSelect={() => onSelectAnswer(key)}
            />
          ))}
        </div>
      </div>

      {/* Bottom nav bar */}
      <div
        className="flex items-center justify-between px-10 py-4 flex-shrink-0"
        style={{ borderTop: "1px solid #E4E8EF", background: "#F4F6FA" }}
      >
        <Button
          variant="outline"
          onPress={onPrev}
          isDisabled={isFirst}
          className="h-[38px] px-5 text-[13.5px] font-medium rounded-xl gap-1.5"
          style={{
            border: "1px solid #D8DAE0",
            color: isFirst ? "#C4C7CF" : "#3D4150",
            background: "#fff",
          }}
        >
          <ChevronLeftIcon />
          {t("takeExam.previous")}
        </Button>

        <Button
          onPress={onNext}
          isDisabled={isLast}
          className="h-[38px] px-6 text-[13.5px] font-semibold text-white rounded-xl gap-1.5"
          style={{
            background: isLast
              ? "#C4C7CF"
              : "linear-gradient(135deg, #0056D2 0%, #0044A8 100%)",
            boxShadow: isLast ? "none" : "0 2px 8px rgba(0,86,210,0.28)",
            letterSpacing: "-0.1px",
          }}
        >
          {t("takeExam.next")}
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
};
