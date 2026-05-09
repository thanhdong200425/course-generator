import { useState } from "react";
import { Skeleton } from "@heroui/react";
import { motion } from "framer-motion";
import { toQuestionType } from "@/helpers/question";
import {
  ChevronIcon,
  EditIcon,
  RegenerateIcon,
} from "@/pages/ExamDetail/icons";
import type { DifficultyLevel, Question } from "@/types/models/exam.model";

const DIFF_COLOR: Record<DifficultyLevel, { bg: string; text: string }> = {
  EASY: { bg: "#E6F9F1", text: "#00734D" },
  MEDIUM: { bg: "#FEF4E2", text: "#92400E" },
  HARD: { bg: "#FEEAEA", text: "#B91C1C" },
};

export function QuestionCard({ q, index }: { q: Question; index: number }) {
  const [expanded, setExpanded] = useState(true);
  const label = q.difficulty;
  const type = toQuestionType([q.optionA, q.optionB, q.optionC, q.optionD]);
  const diff = DIFF_COLOR[label];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="bg-white border border-gray-100 rounded-xl p-5"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500 shrink-0 tabular-nums">
          {index}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex gap-2 flex-wrap mb-2">
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-md"
              style={{ background: "#EEF3FF", color: "#1A52D9" }}
            >
              {type}
            </span>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-md capitalize"
              style={{ background: diff.bg, color: diff.text }}
            >
              {label}
            </span>
          </div>
          <p className="text-[14px] font-medium text-gray-900 leading-snug">
            {q.name}
          </p>
        </div>

        <div className="flex gap-1 shrink-0">
          <button
            title="Regenerate"
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RegenerateIcon />
          </button>
          <button
            title="Edit"
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <EditIcon />
          </button>
          <button
            title={expanded ? "Collapse" : "Expand"}
            onClick={() => setExpanded((v) => !v)}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronIcon open={expanded} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pl-[42px]">
          {type === "MCQ" && (
            <div className="flex flex-col gap-2">
              {[q.optionA, q.optionB, q.optionC, q.optionD].map((choice, i) => {
                const letter = String.fromCharCode(65 + i);
                const correct = letter === q.correctAnswer;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border"
                    style={{
                      background: correct ? "#E6F9F1" : "#FAFBFC",
                      borderColor: correct ? "#A8E6C9" : "#F0F0F0",
                    }}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        background: correct ? "#00BC7D" : "#fff",
                        border: correct ? "none" : "1.5px solid #D4D4D8",
                      }}
                    >
                      {correct && (
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 10 10"
                          fill="none"
                        >
                          <path
                            d="M2 5l2 2 4-4"
                            stroke="white"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      className="text-[13px]"
                      style={{
                        color: correct ? "#00734D" : "#2B3437",
                        fontWeight: correct ? 500 : 400,
                      }}
                    >
                      {String.fromCharCode(65 + i)}. {choice}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {type === "True/False" && (
            <div className="flex gap-2.5">
              {[q.optionA, q.optionB].map((opt) => {
                const correct = opt === q.correctAnswer;
                return (
                  <div
                    key={opt}
                    className="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-lg border"
                    style={{
                      background: correct ? "#E6F9F1" : "#FAFBFC",
                      borderColor: correct ? "#A8E6C9" : "#F0F0F0",
                    }}
                  >
                    {correct && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                      >
                        <circle cx="7" cy="7" r="7" fill="#00BC7D" />
                        <path
                          d="M3.5 7L6 9.5L10.5 4.5"
                          stroke="white"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    <span
                      className="text-[13px]"
                      style={{
                        color: correct ? "#00734D" : "#2B3437",
                        fontWeight: correct ? 500 : 400,
                      }}
                    >
                      {opt}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {type === "Short Answer" && q.correctAnswer && (
            <div
              className="px-3 py-2.5 rounded-lg text-[13px]"
              style={{
                background: "#E6F9F1",
                border: "1px solid #A8E6C9",
                color: "#00734D",
              }}
            >
              <span className="text-[10px] uppercase tracking-wider opacity-60 mr-2">
                Answer
              </span>
              {q.correctAnswer}
            </div>
          )}

          {q.explanation && (
            <div
              className="mt-2.5 px-3 py-2.5 rounded-lg text-[13px] leading-relaxed"
              style={{
                background: "#F5F7FF",
                border: "1px solid #DCE3FF",
                color: "#1A52D9",
              }}
            >
              <span className="text-[10px] uppercase tracking-wider opacity-60 mr-2">
                Explanation
              </span>
              {q.explanation}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export const QuestionCardSkeleton = () => (
  <div className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-start gap-3.5">
      <Skeleton className="w-7 h-7 rounded-lg shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-10 rounded-md" />
          <Skeleton className="h-5 w-14 rounded-md" />
        </div>
        <Skeleton className="h-4 w-full rounded-md" />
        <Skeleton className="h-4 w-3/4 rounded-md" />
      </div>
    </div>
  </div>
);
