import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import { motion } from "framer-motion";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { DifficultyBar } from "../../components/DifficultyBar";
import { useExamByIdQuery } from "../../services/exam.service";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatRelativeDate } from "../../helpers/date";
import type { DifficultyLevel, Question } from "../../types/models/exam.model";
import {
  BackIcon,
  ChevronIcon,
  EditIcon,
  RegenerateIcon,
  ShareIcon,
} from "./icons";

type DifficultyFilter = "all" | "easy" | "medium" | "hard";

function toQuestionType(
  choices: string[],
): "MCQ" | "True/False" | "Short Answer" {
  if (choices.length === 0) return "Short Answer";
  if (choices.length <= 2) return "True/False";
  return "MCQ";
}

const DIFF_COLOR: Record<DifficultyLevel, { bg: string; text: string }> = {
  EASY: { bg: "#E6F9F1", text: "#00734D" },
  MEDIUM: { bg: "#FEF4E2", text: "#92400E" },
  HARD: { bg: "#FEEAEA", text: "#B91C1C" },
};

function QuestionCard({ q, index }: { q: Question; index: number }) {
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
                const correct = choice === q.correctAnswer;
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

const QuestionCardSkeleton = () => (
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

const ExamDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [diffFilter, setDiffFilter] = useState<DifficultyFilter>("all");

  const { data: exam, isLoading, isError, error } = useExamByIdQuery(id!);

  console.log({ exam });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col gap-6 pb-12">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-32 rounded" />
            <span className="text-gray-200">/</span>
            <Skeleton className="h-4 w-48 rounded" />
          </div>
          <Skeleton className="h-52 w-full rounded-2xl" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-64 rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-14 rounded-lg" />
              <Skeleton className="h-8 w-18 rounded-lg" />
            </div>
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <QuestionCardSkeleton key={i} />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  if (isError || !exam) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="text-gray-400 text-sm">
            {isError
              ? `Failed to load exam: ${error?.message ?? "Unknown error"}`
              : "Exam not found."}
          </p>
          <button
            onClick={() => navigate("/generated-exams")}
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
          >
            <BackIcon />
            Back to Generated Exams
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const questions = exam.examItems?.map((item) => item.question) ?? [];
  const thumbColor = thumbColorFromName(exam.subjectId ?? "");
  const total = questions.length || exam.totalQuestions;

  const easyCt = questions.filter((q) => q.difficulty === "EASY").length;
  const medCt = questions.filter((q) => q.difficulty === "MEDIUM").length;
  const hardCt = questions.filter((q) => q.difficulty === "HARD").length;

  const filteredQuestions =
    diffFilter === "all"
      ? questions
      : questions.filter((q) => q.difficulty.toLowerCase() === diffFilter);

  const diffCount: Record<DifficultyFilter, number> = {
    all: total,
    easy: easyCt,
    medium: medCt,
    hard: hardCt,
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <button
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium transition-colors"
            onClick={() => navigate("/generated-exams")}
          >
            <BackIcon />
            Generated Exams
          </button>
          <span>/</span>
          <span className="text-gray-600 truncate max-w-[40ch]">
            {exam.title}
          </span>
        </div>

        {/* Header hero */}
        <section className="relative bg-linear-to-br from-blue-50/60 to-white border border-gray-100 rounded-2xl px-7 py-6 grid grid-cols-[1fr_auto] gap-8 items-center overflow-hidden">
          <div className="absolute w-64 h-64 right-[-80px] top-[-100px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_70%)] pointer-events-none" />

          <div>
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                style={{ background: thumbColor }}
              >
                {exam.subjectId?.charAt(0).toUpperCase() ?? ""}
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-snug mb-3">
              {exam.title}
            </h1>
            <div className="flex gap-3 text-[13px] text-gray-500 flex-wrap">
              <span>{total} questions</span>
              <span>•</span>
              <span>~{Math.round(total * 1.5)} min</span>
              <span>•</span>
              <span>Created {formatRelativeDate(exam.createdAt)}</span>
            </div>
            <div className="flex gap-2.5 mt-5">
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 transition-colors active:scale-[0.98]">
                <EditIcon />
                Edit exam
              </button>
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]">
                <ShareIcon />
                Share
              </button>
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]">
                Assign to class
              </button>
            </div>
          </div>

          {/* Difficulty mix */}
          <div className="min-w-[240px] bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-[11px] text-gray-400 mb-2.5">Difficulty mix</p>
            <DifficultyBar
              easy={easyCt}
              medium={medCt}
              hard={hardCt}
              total={total}
            />
            <div className="flex justify-between text-[11px] text-gray-400 mt-2.5">
              <span>
                <span className="text-emerald-500 font-semibold">●</span>{" "}
                {easyCt} easy
              </span>
              <span>
                <span className="text-amber-500 font-semibold">●</span> {medCt}{" "}
                medium
              </span>
              <span>
                <span className="text-red-500 font-semibold">●</span> {hardCt}{" "}
                hard
              </span>
            </div>
          </div>
        </section>

        {/* Filters + actions */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            {(["all", "easy", "medium", "hard"] as DifficultyFilter[]).map(
              (d) => (
                <button
                  key={d}
                  onClick={() => setDiffFilter(d)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                    diffFilter === d
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span className="capitalize">{d}</span>
                  <span className="text-gray-400 font-normal">
                    {diffCount[d]}
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="flex gap-2">
            <button className="inline-flex items-center gap-1.5 h-8 px-3 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-50 transition-colors">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2 4h8M3.5 6.5h5M5 9h2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              Sort
            </button>
            <button className="inline-flex items-center gap-1.5 h-8 px-3 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-50 transition-colors">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M6 2v8M3 5l3-3 3 3"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Export
            </button>
          </div>
        </div>

        {/* Questions list */}
        <div className="flex flex-col gap-3">
          {filteredQuestions.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              {questions.length === 0
                ? "No questions available for this exam yet."
                : "No questions match this filter."}
            </div>
          ) : (
            filteredQuestions.map((q, i) => (
              <QuestionCard key={q.id} q={q} index={i + 1} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExamDetail;
