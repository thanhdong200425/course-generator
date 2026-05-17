import React from "react";
import type { AnswerKey } from "../TakeExam/takeExam.types";

type RowVariant = "correct" | "incorrect" | "correctAnswer";

interface AnswerResultRowProps {
  letter: AnswerKey;
  text: string;
  variant: RowVariant;
}

const VARIANT_STYLES: Record<
  RowVariant,
  { bg: string; border: string; letterBg: string; letterColor: string; textColor: string }
> = {
  correct: {
    bg: "rgba(40,167,69,0.06)",
    border: "1px solid rgba(40,167,69,0.25)",
    letterBg: "#28A745",
    letterColor: "#FFFFFF",
    textColor: "#1E6B38",
  },
  incorrect: {
    bg: "rgba(220,53,69,0.06)",
    border: "1px solid rgba(220,53,69,0.25)",
    letterBg: "#DC3545",
    letterColor: "#FFFFFF",
    textColor: "#9B2332",
  },
  correctAnswer: {
    bg: "rgba(40,167,69,0.06)",
    border: "1px solid rgba(40,167,69,0.25)",
    letterBg: "#28A745",
    letterColor: "#FFFFFF",
    textColor: "#1E6B38",
  },
};

export const AnswerResultRow: React.FC<AnswerResultRowProps> = ({ letter, text, variant }) => {
  const s = VARIANT_STYLES[variant];

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl"
      style={{ background: s.bg, border: s.border }}
    >
      <span
        className="flex-shrink-0 w-[28px] h-[28px] rounded-lg flex items-center justify-center text-[12px] font-bold"
        style={{ background: s.letterBg, color: s.letterColor }}
      >
        {letter}
      </span>
      <span className="text-[14px] font-medium leading-[1.4]" style={{ color: s.textColor }}>
        {text}
      </span>
    </div>
  );
};
