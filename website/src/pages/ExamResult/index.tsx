import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TestMakerLogo from "@/components/common/TestMakerLogo";
import { ResultSummaryCard } from "./ResultSummaryCard";
import { QuestionBreakdown } from "./QuestionBreakdown";
import type { ExamResultData } from "./examResult.types";
import type { SubmitExamResponse } from "../../types/dtos/exam-session.dto";
import { Button } from "@heroui/react";

const ExamResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const state = location.state as {
    code?: string;
    result?: SubmitExamResponse;
    examTitle?: string;
    subjectName?: string;
    grade?: string;
  } | null;

  const [showExplanations, setShowExplanations] = useState(true);

  if (!state?.result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#EEF2F8] px-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm max-w-md w-full text-center">
          <div className="bg-red-50 text-red-600 size-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t("examResult.empty.title")}</h2>
          <p className="text-gray-500 text-sm mb-6">{t("examResult.empty.description")}</p>
          <button
            onClick={() => navigate("/student-dashboard")}
            className="w-full inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            {t("examResult.empty.backToHome")}
          </button>
        </div>
      </div>
    );
  }

  const questions = state.result.questions || [];
  const unansweredCount = questions.filter(q => q.selectedOption === -1).length;
  const incorrectCount = questions.filter(q => !q.isCorrect && q.selectedOption !== -1).length;
  const optionMap: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];

  const result: ExamResultData = {
    code: state.code || "EXAM",
    title: state.examTitle || t("examResult.titleFallback"),
    subject: state.subjectName || t("examResult.subjectFallback"),
    grade: state.grade || t("examResult.gradeFallback"),
    correctCount: state.result.totalCorrect,
    incorrectCount: incorrectCount,
    unansweredCount: unansweredCount,
    totalQuestions: state.result.totalQuestions,
    scorePercent: Math.floor((state.result.totalCorrect / state.result.totalQuestions) * 100),
    timeTaken: state.result.timeTakenSeconds
      ? state.result.timeTakenSeconds < 60
        ? t("examResult.duration.seconds", { seconds: state.result.timeTakenSeconds })
        : t("examResult.duration.minutesSeconds", {
            minutes: Math.floor(state.result.timeTakenSeconds / 60),
            seconds: state.result.timeTakenSeconds % 60,
          })
      : t("examResult.duration.notAvailable"),
    questions: questions.map((q, index) => ({
      id: q.questionId,
      number: index + 1,
      stem: q.text,
      status: q.isCorrect ? "correct" : (q.selectedOption === -1 ? "unanswered" : "incorrect"),
      selectedAnswer: q.selectedOption !== -1 ? optionMap[q.selectedOption] : undefined,
      correctAnswer: q.correctOption !== -1 ? optionMap[q.correctOption] : undefined,
      optionA: q.options[0] || "A",
      optionB: q.options[1] || "B",
      optionC: q.options[2] || "C",
      optionD: q.options[3] || "D",
      explanation: q.explanation || t("examResult.noExplanation"),
    })),
  };

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <header className="px-6 py-4 bg-white" style={{ borderBottom: "1px solid #ECEDEF" }}>
        <div className="flex items-center justify-between">
          <TestMakerLogo />
          <Button
            onPress={() => navigate("/student-dashboard")}
            size="sm"
            variant="secondary"
            className="rounded-full font-semibold"
          >
            {t("examResult.backToHome")}
          </Button>
        </div>
      </header>

      <main className="flex flex-col items-center px-4 py-8">
        <div className="w-full max-w-[720px] flex flex-col gap-6">
          <ResultSummaryCard result={result} />
          <QuestionBreakdown
            questions={result.questions}
            showExplanations={showExplanations}
            onToggleExplanations={setShowExplanations}
          />
        </div>
      </main>
    </div>
  );
};

export default ExamResult;
