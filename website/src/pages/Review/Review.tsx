import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Card, Chip, Dropdown } from "@heroui/react";
import { Check, ChevronDown, Ellipsis } from "@gravity-ui/icons";
import { motion } from "framer-motion";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import type { GeneratedQuestionResponse } from "../../types/dtos/generate-questions.dto";
import "../../styles/pages/review.css";

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  index: string;
  text: string;
  difficulty: "Easy" | "Medium" | "Hard";
  options: Option[];
  explanation: string;
}

const OPTION_IDS = ["A", "B", "C", "D"] as const;

function transformQuestions(raw: GeneratedQuestionResponse[]): Question[] {
  return raw.map((q, i) => ({
    id: `q${i + 1}`,
    index: String(i + 1).padStart(2, "0"),
    text: q.question,
    difficulty: (q.difficulty.charAt(0).toUpperCase() +
      q.difficulty.slice(1)) as "Easy" | "Medium" | "Hard",
    options: q.options.map((text, j) => ({
      id: OPTION_IDS[j],
      text,
      isCorrect: q.correctOptions.includes(text),
    })),
    explanation: q.answer,
  }));
}

const steps = [
  { id: "01", label: "Config" },
  { id: "02", label: "Generating" },
  { id: "03", label: "Review" },
];

const Review: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedQuestions, setExpandedQuestions] = useState<string[]>([]);

  const rawQuestions =
    (location.state as { questions: GeneratedQuestionResponse[] } | null)
      ?.questions ?? null;

  useEffect(() => {
    if (!rawQuestions) navigate("/dashboard", { replace: true });
  }, []);

  const questions = useMemo(
    () => (rawQuestions ? transformQuestions(rawQuestions) : []),
    [rawQuestions],
  );

  const easyCnt = questions.filter((q) => q.difficulty === "Easy").length;
  const mediumCnt = questions.filter((q) => q.difficulty === "Medium").length;
  const hardCnt = questions.filter((q) => q.difficulty === "Hard").length;

  const toggleExplanation = (id: string) => {
    setExpandedQuestions((prev) =>
      prev.includes(id) ? prev.filter((qId) => qId !== id) : [...prev, id],
    );
  };

  return (
    <DashboardLayout backgroundColor="#F8F9FA">
      <div className="review-page-container">
        {/* Stepper */}
        <div className="upload-hub-stepper mb-12">
          {steps.map((step, index) => {
            const isCompleted = index < 2;
            const isActive = index === 2;
            return (
              <div
                key={step.id}
                className={`step-item ${isActive || isCompleted ? "step-active" : "step-inactive"}`}
              >
                <div className="step-number">
                  {isCompleted ? <Check width={16} height={16} /> : step.id}
                </div>
                <div className="step-label">{step.label}</div>
              </div>
            );
          })}
        </div>

        {/* Header Section */}
        <div className="review-header">
          <div className="review-title-group">
            <h1 className="review-title">Review your exam</h1>
            <Chip className="review-count-chip">{questions.length}</Chip>
          </div>
          <div className="review-actions">
            <Dropdown>
              <Dropdown.Trigger className="review-export-btn">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-download"
                >
                  <path d="M12 15V3" />
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="m7 10 5 5 5-5" />
                </svg>
                Export
                <ChevronDown width={16} />
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-40 p-1 bg-white border border-slate-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    PDF Document (.pdf)
                  </Dropdown.Item>
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    Word Document (.docx)
                  </Dropdown.Item>
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    Markdown (.md)
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
            <Button className="review-save-btn">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Save exam</span>
            </Button>
          </div>
        </div>

        <div className="review-stats">
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-green-500" />
              {easyCnt} Easy
            </div>
          </Chip>
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-orange-500" />
              {mediumCnt} Medium
            </div>
          </Chip>
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-red-500" />
              {hardCnt} Hard
            </div>
          </Chip>
        </div>

        <div className="review-question-list">
          <div className="space-y-6">
            {questions.map((q) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="question-card">
                  <div className="question-card-header">
                    <div className="flex gap-[12px] flex-1">
                      <div className="question-index-badge">{q.index}</div>
                      <div className="question-content-area">
                        <h3 className="question-text">{q.text}</h3>
                        <div className="question-tags">
                          <Chip
                            size="sm"
                            variant="secondary"
                            className={`difficulty-tag ${q.difficulty === "Easy" ? "easy" : q.difficulty === "Medium" ? "medium" : "hard"}`}
                          >
                            {q.difficulty}
                          </Chip>
                        </div>
                      </div>
                    </div>
                    <div className="question-actions">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="hide-answer-btn"
                      >
                        <div className="flex items-center gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M7.7385 6.44482L8.496 10.7078C8.50448 10.758 8.49744 10.8096 8.47581 10.8557C8.45418 10.9018 8.419 10.9402 8.37496 10.9657C8.33093 10.9913 8.28015 11.0028 8.2294 10.9987C8.17866 10.9946 8.13037 10.9751 8.091 10.9428L6.301 9.59932C6.21459 9.53477 6.10961 9.49989 6.00175 9.49989C5.89388 9.49989 5.78891 9.53477 5.7025 9.59932L3.9095 10.9423C3.87016 10.9745 3.82193 10.994 3.77125 10.9981C3.72056 11.0022 3.66983 10.9907 3.62583 10.9653C3.58182 10.9398 3.54664 10.9015 3.52496 10.8555C3.50328 10.8095 3.49614 10.758 3.5045 10.7078L4.2615 6.44482"
                              stroke="#0162DD"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M6 7C7.65685 7 9 5.65685 9 4C9 2.34315 7.65685 1 6 1C4.34315 1 3 2.34315 3 4C3 5.65685 4.34315 7 6 7Z"
                              stroke="#0162DD"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          Hide answer
                        </div>
                      </Button>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="secondary"
                        className="text-slate-400"
                      >
                        <Ellipsis width={18} />
                      </Button>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="question-options-container ml-14">
                    {q.options.map((option) => (
                      <div
                        key={option.id}
                        className={`option-item ${option.isCorrect ? "correct" : "incorrect"}`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`option-badge ${option.isCorrect ? "correct" : "incorrect"}`}
                          >
                            {option.id}
                          </div>
                          <span
                            className={`option-text ${option.isCorrect ? "correct" : "incorrect"}`}
                          >
                            {option.text}
                          </span>
                        </div>
                        {option.isCorrect && (
                          <div className="correct-label">Correct</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Explanation Toggle */}
                  <div className="question-explanation-container ml-14">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleExplanation(q.id)}
                      className="explanation-toggle-btn h-auto py-1 px-2 -ml-2 text-slate-500 hover:text-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <g clipPath="url(#clip0_23_4723)">
                            <path
                              d="M8.75 8.1665C8.86667 7.58317 9.15833 7.17484 9.625 6.70817C10.2083 6.18317 10.5 5.42484 10.5 4.6665C10.5 3.73825 10.1313 2.84801 9.47487 2.19163C8.8185 1.53525 7.92826 1.1665 7 1.1665C6.07174 1.1665 5.1815 1.53525 4.52513 2.19163C3.86875 2.84801 3.5 3.73825 3.5 4.6665C3.5 5.24984 3.61667 5.94984 4.375 6.70817C4.78333 7.1165 5.13333 7.58317 5.25 8.1665"
                              stroke="currentColor"
                              strokeWidth="1.16667"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M5.25 10.5H8.75"
                              stroke="currentColor"
                              strokeWidth="1.16667"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M5.83334 12.8335H8.16668"
                              stroke="currentColor"
                              strokeWidth="1.16667"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_23_4723">
                              <rect width="14" height="14" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                        <span className="explanation-toggle-label">
                          {expandedQuestions.includes(q.id)
                            ? "Hide explanation"
                            : "Show explanation"}
                        </span>
                        <motion.div
                          animate={{
                            rotate: expandedQuestions.includes(q.id) ? 180 : 0,
                          }}
                          className="flex items-center"
                        >
                          <ChevronDown width={14} />
                        </motion.div>
                      </div>
                    </Button>

                    {expandedQuestions.includes(q.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="overflow-hidden"
                      >
                        <div className="explanation-box">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            viewBox="0 0 15 15"
                            fill="none"
                            className="flex-shrink-0 mt-0.5"
                          >
                            <path
                              d="M9.375 8.75C9.5 8.125 9.8125 7.6875 10.3125 7.1875C10.9375 6.625 11.25 5.8125 11.25 5C11.25 4.00544 10.8549 3.05161 10.1517 2.34835C9.44839 1.64509 8.49456 1.25 7.5 1.25C6.50544 1.25 5.55161 1.64509 4.84835 2.34835C4.14509 3.05161 3.75 4.00544 3.75 5C3.75 5.625 3.875 6.375 4.6875 7.1875C5.125 7.625 5.5 8.125 5.625 8.75"
                              stroke="#0162DD"
                              strokeWidth="1.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M5.625 11.25H9.375"
                              stroke="#0162DD"
                              strokeWidth="1.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M6.25 13.75H8.75"
                              stroke="#0162DD"
                              strokeWidth="1.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <p className="explanation-text">{q.explanation}</p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Review;
