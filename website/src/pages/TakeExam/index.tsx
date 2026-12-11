import { useLocation, useNavigate } from "react-router-dom";
import { TakeExamHeader } from "./TakeExamHeader";
import { QuestionNavigator } from "./QuestionNavigator";
import { QuestionPanel } from "./QuestionPanel";
import { useTakeExamSession } from "./useTakeExamSession";
import { toast } from "@heroui/react";
import { useSubmitExamSessionMutation } from "../../services/exam-session.service";
import { useTranslation } from "react-i18next";

const TakeExam = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { 
    code?: string; 
    studentName?: string;
    sessionId?: string;
    submissionId?: string;
    questions?: Array<{
      questionId: string;
      text: string;
      options: string[];
      order: number;
    }>;
    timeLimitMins?: number;
  } | null;

  const code = state?.code ?? "EXAM-1568";

  if (!state?.questions || !state?.submissionId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#EEF2F8] px-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm max-w-md w-full text-center">
          <div className="bg-red-50 text-red-600 size-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t("takeExam.invalidAccess.title")}</h2>
          <p className="text-gray-500 text-sm mb-6">{t("takeExam.invalidAccess.message")}</p>
          <button
            onClick={() => navigate("/join")}
            className="w-full inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            {t("takeExam.invalidAccess.backToJoin")}
          </button>
        </div>
      </div>
    );
  }

  // Map the questions to the format expected by the UI
  const session = {
    code: state.code || "EXAM",
    title: t("takeExam.title"),
    timeLimitSeconds: (state.timeLimitMins || 45) * 60,
    questions: state.questions.map((q) => ({
      id: q.questionId,
      stem: q.text,
      optionA: q.options[0] || "A",
      optionB: q.options[1] || "B",
      optionC: q.options[2] || "C",
      optionD: q.options[3] || "D",
    })),
  };

  const {
    currentIndex,
    answers,
    flagged,
    answeredCount,
    flaggedCount,
    isFirst,
    isLast,
    selectAnswer,
    toggleFlag,
    goPrev,
    goNext,
    goToQuestion,
  } = useTakeExamSession(session);

  const currentQuestion = session.questions[currentIndex];

  const { mutate: submitExam, isPending: isSubmitting } = useSubmitExamSessionMutation({
    onSuccess: (data) => {
      toast.success(t("takeExam.submitSuccess"));
      // Chuyển sang trang kết quả mang theo dữ liệu thật
      navigate("/exam-result", {
        state: {
          code,
          result: data
        }
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || t("takeExam.submitError");
      toast.danger(message);
    }
  });

  const handleSubmit = () => {
    const confirmed = window.confirm(
      t("takeExam.confirmSubmit.message", {
        answered: answeredCount,
        total: session.questions.length,
      })
    );
    if (confirmed) {
      if (!state.sessionId) {
        toast.danger(t("takeExam.sessionIdMissing"));
        return;
      }

      // Format answers
      const answersArray = Object.entries(answers).map(([questionId, selectedOption]) => {
        return {
          questionId,
          selectedOption, // Đã là "A", "B", "C", "D" rồi
        };
      });

      submitExam({
        sessionId: state.sessionId,
        body: {
          answers: answersArray,
          isAutoSubmit: false,
        }
      });
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#EEF2F8]">
      <TakeExamHeader
        title={session.title}
        timeLimitSeconds={session.timeLimitSeconds}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      <div className="flex flex-1 overflow-hidden">
        <QuestionNavigator
          total={session.questions.length}
          currentIndex={currentIndex}
          answers={answers}
          questionIds={session.questions.map((q) => q.id)}
          flagged={flagged}
          answeredCount={answeredCount}
          flaggedCount={flaggedCount}
          onGoToQuestion={goToQuestion}
        />

        <main className="flex-1 overflow-hidden">
          <QuestionPanel
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            total={session.questions.length}
            selectedAnswer={answers[currentQuestion.id]}
            isFlagged={flagged.has(currentIndex)}
            isFirst={isFirst}
            isLast={isLast}
            onSelectAnswer={selectAnswer}
            onToggleFlag={toggleFlag}
            onPrev={goPrev}
            onNext={goNext}
          />
        </main>
      </div>
    </div>
  );
};

export default TakeExam;
