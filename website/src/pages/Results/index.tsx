import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { StepIndicator } from "../../components/StepIndicator";
import { getExamWizardSteps } from "../../configs/examWizardSteps";
import { Card } from "@heroui/react";
import type { GeneratedExam, GeneratedExamQuestion } from "../../types";
import { useSaveExamMutation } from "../../services/exam.service";
import { toast } from "@heroui/react";

export type ResultsLocationState = {
  exam: GeneratedExam;
};

const ResultsPage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const state = location.state as ResultsLocationState | null;
  const initialExam = state?.exam;

  const [exam, setExam] = useState<GeneratedExam | undefined>(initialExam);
  const [isEditing, setIsEditing] = useState(false);
  const [editableQuestions, setEditableQuestions] = useState<
    GeneratedExamQuestion[]
  >([]);

  const saveExamMutation = useSaveExamMutation();

  const [isDownloadOpen, setIsDownloadOpen] = React.useState(false);

  const handleDownload = async (format: "pdf" | "docx") => {
    if (!exam) return;
    setIsDownloadOpen(false);

    try {
      if (format === "pdf") {
        const { exportToPdf } = await import("../../utils/exportUtils");
        await exportToPdf(exam);
      } else {
        const { exportToDocx } = await import("../../utils/exportUtils");
        await exportToDocx(exam);
      }
    } catch (error) {
      console.error(`Export to ${format} failed:`, error);
      alert(t("results.exportError", { format: format.toUpperCase() }));
    }
  };

  if (!exam) {
    return (
      <DashboardLayout>
        <div id="results-page-wrapper">
          <div className="mb-6 w-full">
            <StepIndicator steps={getExamWizardSteps(3, t)} />
          </div>
          <p className="text-gray-500 mb-4">{t("results.emptyState")}</p>
          <Link
            to="/create-exam"
            className="text-blue-600 font-semibold hover:underline"
          >
            {t("results.goToCreate")}
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const handleEditClick = () => {
    setEditableQuestions(JSON.parse(JSON.stringify(exam.questions || [])));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    setExam({ ...exam, questions: editableQuestions });
    setIsEditing(false);
  };

  const handleSaveToLibrary = async () => {
    if (!exam) return;

    const subjectId = exam.subjectId;
    const chapterId = exam.chapterId;

    const questions = (exam.questions || []).map((q) => ({
      question: q.stem,
      optionA: q.choices[0],
      optionB: q.choices[1],
      optionC: q.choices[2],
      optionD: q.choices[3],
      correctAnswer: q.answer,
      explanation: q.explanation,
      difficulty:
        q.difficulty_score <= 0.3
          ? "EASY"
          : q.difficulty_score <= 0.7
            ? "MEDIUM"
            : "HARD",
      difficultyScore: q.difficulty_score,
      bloomLevel: q.bloom_level,
    }));

    const saveBody = {
      subjectId,
      chapterId,
      title: exam.title,
      totalQuestions: exam.questionCount,
      difficultyEasy: (exam.questions || []).filter(
        (q) => q.difficulty_score <= 0.3,
      ).length,
      difficultyMedium: (exam.questions || []).filter(
        (q) => q.difficulty_score > 0.3 && q.difficulty_score <= 0.7,
      ).length,
      difficultyHard: (exam.questions || []).filter(
        (q) => q.difficulty_score > 0.7,
      ).length,
      questions,
    };

    console.log("Final Save Payload:", saveBody);

    try {
      await saveExamMutation.mutateAsync(saveBody);
      toast.success(t("results.saveSuccessTitle"), {
        description: t("results.saveSuccessDescription"),
      });
    } catch (err) {
      console.error("Save failed:", err);
      toast.danger(t("results.saveErrorTitle"), {
        description: t("results.saveErrorDescription"),
      });
    }
  };

  const handleQuestionChange = (
    index: number,
    field: keyof GeneratedExamQuestion,
    value: any,
  ) => {
    const updated = [...editableQuestions];
    updated[index] = { ...updated[index], [field]: value };
    setEditableQuestions(updated);
  };

  const handleOptionChange = (
    qIndex: number,
    optIndex: number,
    value: string,
  ) => {
    const updated = [...editableQuestions];
    const choices = [...updated[qIndex].choices];

    // Match up the correct answer if it's being edited
    const oldChoice = choices[optIndex];
    if (updated[qIndex].answer === oldChoice) {
      updated[qIndex].answer = value;
    }

    choices[optIndex] = value;
    updated[qIndex] = { ...updated[qIndex], choices };
    setEditableQuestions(updated);
  };

  const handleCorrectAnswerChange = (qIndex: number, correctChoice: string) => {
    const updated = [...editableQuestions];
    updated[qIndex].answer = correctChoice;
    setEditableQuestions(updated);
  };

  const moveQuestion = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === editableQuestions.length - 1) return;

    const newQuestions = [...editableQuestions];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    const temp = newQuestions[index];
    newQuestions[index] = newQuestions[targetIndex];
    newQuestions[targetIndex] = temp;

    setEditableQuestions(newQuestions);
  };

  const currentQuestions = isEditing ? editableQuestions : exam.questions || [];

  return (
    <DashboardLayout>
      <div id="results-page-wrapper">
        <div id="step-indicator-container" className="mb-6 w-full">
          <StepIndicator steps={getExamWizardSteps(3, t)} />
        </div>
        <div id="results-header">
          <div id="results-title-section">
            <span
              id="results-label"
              className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em] mb-2 block"
            >
              {t("results.eyebrow")}
            </span>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
              {exam.title}
            </h2>
            <p id="results-meta" className="text-gray-500 font-medium">
              {t("results.meta", {
                date: new Date(exam.createdAt).toLocaleDateString(),
                count: exam.questionCount,
              })}
            </p>
          </div>
          <div
            id="results-actions"
            className="flex items-center gap-3 relative"
          >
            {!isEditing ? (
              <>
                <button
                  onClick={handleSaveToLibrary}
                  disabled={saveExamMutation.isPending}
                  className="h-10 px-6 bg-green-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-green-100 hover:bg-green-700 transition-all font-inter disabled:opacity-50"
                >
                  {saveExamMutation.isPending
                    ? t("results.saving")
                    : t("results.saveExam")}
                </button>
                <button
                  onClick={handleEditClick}
                  className="h-10 px-6 border border-gray-200 bg-white rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all font-inter"
                >
                  {t("results.edit")}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setIsDownloadOpen(!isDownloadOpen)}
                    className="h-10 px-6 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2 font-inter"
                  >
                    {t("results.download")}
                    <svg
                      className={`w-4 h-4 transition-transform ${isDownloadOpen ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>

                  {isDownloadOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2 animate-in fade-in slide-in-from-top-1">
                      <button
                        onClick={() => handleDownload("pdf")}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-between font-inter"
                      >
                        {t("results.formatPdf")}
                        <span className="text-[10px] font-bold bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
                          PDF
                        </span>
                      </button>
                      <button
                        onClick={() => handleDownload("docx")}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-between font-inter"
                      >
                        {t("results.formatDocx")}
                        <span className="text-[10px] font-bold bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded">
                          DOCX
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                <button className="h-10 px-6 bg-[#0056D2] text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all font-inter">
                  {t("results.exportToLms")}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleCancelEdit}
                  className="h-10 px-6 border border-gray-200 bg-white rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all font-inter"
                >
                  {t("common.cancel")}
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="h-10 px-6 bg-green-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-green-100 hover:bg-green-700 transition-all font-inter"
                >
                  {t("results.saveEdit")}
                </button>
              </>
            )}
          </div>
        </div>

        <div id="questions-list">
          {currentQuestions.map((q, i) => (
            <Card
              key={isEditing ? `edit-${q.id}-${i}` : q.id}
              className="question-card relative"
            >
              <div className="question-header">
                <span className="question-number">{i + 1}</span>
                <div className="question-badges">
                  <span
                    className={`question-badge ${q.difficulty_score > 0.6 ? "question-difficulty-high" : "question-difficulty-low"}`}
                  >
                    {t("results.difficultyBadge", {
                      score: Math.round(q.difficulty_score * 10),
                    })}
                  </span>
                  <span className="question-badge question-bloom">
                    {t("results.bloomBadge", { level: q.bloom_level })}
                  </span>
                </div>
                {isEditing && (
                  <div className="ml-auto flex gap-2">
                    <button
                      onClick={() => moveQuestion(i, "up")}
                      disabled={i === 0}
                      className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-600 transition-colors"
                      title={t("results.moveUp")}
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => moveQuestion(i, "down")}
                      disabled={i === currentQuestions.length - 1}
                      className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-600 transition-colors"
                      title={t("results.moveDown")}
                    >
                      ↓
                    </button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <textarea
                  className="w-full text-lg font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resizenone"
                  value={q.stem}
                  onChange={(e) =>
                    handleQuestionChange(i, "stem", e.target.value)
                  }
                  rows={2}
                  placeholder={t("results.stemPlaceholder")}
                />
              ) : (
                <h3 className="question-stem">{q.stem}</h3>
              )}

              <div className="options-grid">
                {q.choices.map((choice, idx) => {
                  const isCorrect = choice === q.answer;
                  const label = String.fromCharCode(65 + idx);
                  return (
                    <div
                      key={idx}
                      className={`option-item ${!isEditing && isCorrect ? "option-item-correct" : "option-item-normal"}`}
                    >
                      <span
                        className={`option-label ${!isEditing && isCorrect ? "option-label-correct" : "option-label-normal"}`}
                      >
                        {label}
                      </span>
                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-3">
                          <input
                            type="text"
                            value={choice}
                            onChange={(e) =>
                              handleOptionChange(i, idx, e.target.value)
                            }
                            className="flex-1 border-b border-gray-300 bg-transparent px-2 py-1 focus:outline-none focus:border-blue-500 text-sm"
                            placeholder={t("results.optionPlaceholder", {
                              label,
                            })}
                          />
                          <input
                            type="radio"
                            name={`correct-answer-${i}`}
                            checked={isCorrect}
                            onChange={() =>
                              handleCorrectAnswerChange(i, choice)
                            }
                            className="w-4 h-4 text-blue-600 cursor-pointer"
                            title={t("results.markCorrect")}
                          />
                        </div>
                      ) : (
                        <>
                          {choice}
                          {isCorrect && <span className="ml-auto">✓</span>}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="explanation-box mt-4">
                <h4 className="explanation-header">
                  <span className="text-sm">👁️</span> {t("results.explanation")}
                </h4>
                {isEditing ? (
                  <textarea
                    className="w-full mt-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                    value={q.explanation || ""}
                    onChange={(e) =>
                      handleQuestionChange(i, "explanation", e.target.value)
                    }
                    rows={2}
                    placeholder={t("results.explanationPlaceholder")}
                  />
                ) : (
                  <p className="text-sm text-gray-600 italic leading-relaxed">
                    {q.explanation || "—"}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ResultsPage;
