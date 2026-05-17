import { useState } from "react";
import { useLocation } from "react-router-dom";
import TestMakerLogo from "@/components/common/TestMakerLogo";
import { ResultSummaryCard } from "./ResultSummaryCard";
import { QuestionBreakdown } from "./QuestionBreakdown";
import { getMockExamResult } from "./examResult.mock";

const ExamResult = () => {
  const location = useLocation();
  const code = (location.state as { code?: string } | null)?.code ?? "MATH-4821";
  const result = getMockExamResult(code);
  const [showExplanations, setShowExplanations] = useState(true);

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <header className="px-6 py-4 bg-white" style={{ borderBottom: "1px solid #ECEDEF" }}>
        <TestMakerLogo />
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
