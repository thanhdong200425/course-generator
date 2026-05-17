import { useLocation, useNavigate } from "react-router-dom";
import { TakeExamHeader } from "./TakeExamHeader";
import { QuestionNavigator } from "./QuestionNavigator";
import { QuestionPanel } from "./QuestionPanel";
import { useTakeExamSession } from "./useTakeExamSession";
import { getMockTakeExamSession } from "./takeExam.mock";

const TakeExam = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { code?: string; studentName?: string } | null;
  const code = state?.code ?? "MATH-4821";

  const session = getMockTakeExamSession(code);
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

  const handleSubmit = () => {
    const confirmed = window.confirm(
      `Submit exam?\n\nAnswered: ${answeredCount} / ${session.questions.length}`
    );
    if (confirmed) {
      navigate("/exam-result", { state: { code } });
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#EEF2F8]">
      <TakeExamHeader
        title={session.title}
        timeLimitSeconds={session.timeLimitSeconds}
        onSubmit={handleSubmit}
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
