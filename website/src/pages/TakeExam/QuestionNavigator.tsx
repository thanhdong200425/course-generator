import React from "react";
import { useTranslation } from "react-i18next";
import type { AnswerKey } from "./takeExam.types";

interface QuestionNavigatorProps {
  total: number;
  currentIndex: number;
  answers: Record<string, AnswerKey>;
  questionIds: string[];
  flagged: Set<number>;
  answeredCount: number;
  flaggedCount: number;
  onGoToQuestion: (i: number) => void;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  total,
  currentIndex,
  answers,
  questionIds,
  flagged,
  answeredCount,
  flaggedCount,
  onGoToQuestion,
}) => {
  const { t } = useTranslation();
  return (
    <aside
      className="flex flex-col flex-shrink-0 overflow-y-auto"
      style={{
        width: 200,
        background: "#F4F6FA",
        borderRight: "1px solid #E4E8EF",
      }}
    >
      {/* Label */}
      <div className="px-4 pt-5 pb-3">
        <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9295A0]">
          {t("takeExam.navigator.title")}
        </span>
      </div>

      {/* Grid */}
      <div className="px-3 grid grid-cols-4 gap-1.5">
        {Array.from({ length: total }, (_, i) => {
          const isCurrent = i === currentIndex;
          const isAnswered = !!answers[questionIds[i]];
          const isFlagged = flagged.has(i);

          let bg = "#FFFFFF";
          let border = "1px solid #D8DAE0";
          let textColor = "#3D4150";
          let shadow = "none";

          if (isCurrent) {
            bg = "#0056D2";
            border = "1px solid #0056D2";
            textColor = "#FFFFFF";
            shadow = "0 2px 6px rgba(0,86,210,0.35)";
          } else if (isAnswered) {
            bg = "rgba(0,86,210,0.08)";
            border = "1px solid rgba(0,86,210,0.25)";
            textColor = "#0056D2";
          }

          return (
            <button
              key={i}
              aria-current={isCurrent ? "true" : undefined}
              onClick={() => onGoToQuestion(i)}
              className="relative flex items-center justify-center rounded-lg text-[12px] font-semibold transition-all duration-100 select-none"
              style={{
                height: 36,
                background: bg,
                border,
                color: textColor,
                boxShadow: shadow,
              }}
            >
              <span className="relative inline-flex items-start">
                {i + 1}
                {isFlagged && (
                  <span
                    className="w-[5px] h-[5px] rounded-full flex-shrink-0 -mt-0.5 -mr-1"
                    style={{
                      background: isCurrent ? "rgba(255,255,255,0.85)" : "#F59E0B",
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Footer stats */}
      <div className="px-4 py-5 border-t border-[#E4E8EF]">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[12px] text-[#6B7180]">{t("takeExam.navigator.answered")}</span>
          <span className="text-[12px] font-semibold text-[#1A1D23]">
            {answeredCount} / {total}
          </span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-[12px] text-[#6B7180]">{t("takeExam.navigator.flagged")}</span>
          <span className="text-[12px] font-semibold text-[#1A1D23]">{flaggedCount}</span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <div
              className="w-[10px] h-[10px] rounded-[3px]"
              style={{ background: "rgba(0,86,210,0.12)", border: "1px solid rgba(0,86,210,0.3)" }}
            />
            <span className="text-[10.5px] text-[#9295A0]">{t("takeExam.navigator.answered")}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="relative w-[10px] h-[10px] rounded-[3px] bg-white border border-[#D8DAE0]">
              <span
                className="absolute -top-[2px] -right-[2px] w-[5px] h-[5px] rounded-full"
                style={{ background: "#F59E0B" }}
              />
            </div>
            <span className="text-[10.5px] text-[#9295A0]">{t("takeExam.navigator.flagged")}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
