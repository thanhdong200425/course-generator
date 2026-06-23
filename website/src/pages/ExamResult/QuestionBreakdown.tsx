import React from "react";
import { useTranslation } from "react-i18next";
import { QuestionResultCard } from "./QuestionResultCard";
import type { QuestionResult } from "./examResult.types";

interface QuestionBreakdownProps {
  questions: QuestionResult[];
  showExplanations: boolean;
  onToggleExplanations: (value: boolean) => void;
}

export const QuestionBreakdown: React.FC<QuestionBreakdownProps> = ({
  questions,
  showExplanations,
  onToggleExplanations,
}) => {
  const { t } = useTranslation();

  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2
          className="font-bold text-[#1A1D23]"
          style={{ fontSize: 18, letterSpacing: "-0.3px" }}
        >
          {t("examResult.breakdown.title")}
        </h2>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <span className="text-[13px] font-medium text-[#6B7180]">{t("examResult.breakdown.explanations")}</span>
          <button
            type="button"
            role="switch"
            aria-checked={showExplanations}
            onClick={() => onToggleExplanations(!showExplanations)}
            className="relative w-[40px] h-[22px] rounded-full transition-colors duration-200"
            style={{
              background: showExplanations ? "#0056D2" : "#D8DAE0",
            }}
          >
            <span
              className="absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white transition-all duration-200"
              style={{
                left: showExplanations ? 20 : 2,
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }}
            />
          </button>
        </label>
      </div>

      <div className="flex flex-col gap-3">
        {questions.map((q) => (
          <QuestionResultCard key={q.id} question={q} showExplanation={showExplanations} />
        ))}
      </div>
    </section>
  );
};
