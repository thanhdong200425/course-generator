import React from "react";
import type { AnswerKey } from "./takeExam.types";

interface AnswerOptionProps {
  letter: AnswerKey;
  text: string;
  selected: boolean;
  onSelect: () => void;
}

const LETTER_LABELS: Record<AnswerKey, string> = {
  A: "A",
  B: "B",
  C: "C",
  D: "D",
};

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  letter,
  text,
  selected,
  onSelect,
}) => {
  return (
    <button
      aria-pressed={selected}
      onClick={onSelect}
      className="w-full flex items-center gap-4 px-5 py-4 rounded-xl text-left transition-all duration-150"
      style={{
        background: selected ? "rgba(0,86,210,0.05)" : "#FFFFFF",
        border: selected ? "1.5px solid #0056D2" : "1.5px solid #E4E8EF",
        boxShadow: selected
          ? "0 0 0 3px rgba(0,86,210,0.12)"
          : "0 1px 3px rgba(0,0,0,0.05)",
      }}
    >
      {/* Letter badge */}
      <span
        className="flex-shrink-0 w-[30px] h-[30px] rounded-lg flex items-center justify-center text-[13px] font-semibold transition-colors duration-150"
        style={{
          background: selected ? "#0056D2" : "#F0F2F5",
          color: selected ? "#FFFFFF" : "#5C6070",
        }}
      >
        {LETTER_LABELS[letter]}
      </span>

      {/* Option text */}
      <span
        className="text-[14.5px] leading-[1.45]"
        style={{
          color: selected ? "#0056D2" : "#1A1D23",
          fontWeight: selected ? 500 : 400,
        }}
      >
        {text}
      </span>
    </button>
  );
};
