import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { JoinExamNavbar } from "../JoinExam/JoinExamNavbar";
import { ExamInfoPanel } from "./ExamInfoPanel";
import { BeginPanel } from "./BeginPanel";
import { useExamSessionByCodeQuery } from "../../services/exam-session.service";

const ExamLobby = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Code comes via router state on the direct path, or via a query param when
  // we returned here through the sign-in redirect (which can't carry state).
  const code: string =
    (location.state as { code?: string })?.code ??
    searchParams.get("code") ??
    "EXAM-1568";
  
  const { data: session, isLoading, isError } = useExamSessionByCodeQuery(code);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">{t("examLobby.loading")}</p>
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <div className="bg-red-50 text-red-600 size-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t("examLobby.notFound.title")}</h2>
          <p className="text-gray-500 text-sm mb-6">{t("examLobby.notFound.descriptionBefore")}<span className="font-semibold text-gray-700">{code}</span>{t("examLobby.notFound.descriptionAfter")}</p>
          <button
            onClick={() => navigate("/join")}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            {t("examLobby.notFound.backToJoin")}
          </button>
        </div>
      </div>
    );
  }

  const examData = {
    code: session.inviteCode,
    status: session.status as any,
    title: session.examTitle,
    subject: session.subjectName || "General",
    grade: session.grade ? `Grade ${session.grade}` : "Grade 10",
    questionCount: session.questionCount,
    timeLimitMinutes: session.timeLimitMins || 0,
    id: session.id,
  };

  // Map ACTIVE to OPEN for the UI status badge
  if (examData.status === "ACTIVE") {
    examData.status = "OPEN";
  }

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(145deg, #DDE8F5 0%, #E8EFF9 40%, #EFF3FB 70%, #E4EDF7 100%)",
      }}
    >
      {/* Radial highlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(255,255,255,0.55) 0%, transparent 70%)",
        }}
      />

      <JoinExamNavbar />

      <main className="relative z-10 w-full flex items-center justify-center px-4 py-20">
        <div
          className="w-full bg-white rounded-[24px] overflow-hidden"
          style={{
            maxWidth: 780,
            boxShadow:
              "0 4px 6px rgba(0,0,0,0.04), 0 16px 48px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05)",
          }}
        >
          <div className="grid grid-cols-[1fr_1fr]">
            {/* Left: exam info */}
            <div style={{ borderRight: "1px solid #ECEDEF" }}>
              <ExamInfoPanel exam={examData} />
            </div>

            {/* Right: begin form */}
            <BeginPanel exam={examData} />
          </div>
        </div>

        {/* Back link */}
        <button
          onClick={() => navigate("/join")}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[12.5px] text-[#9295A0] hover:text-[#5C6070] transition-colors"
        >
          {t("examLobby.backToCodeEntry")}
        </button>
      </main>
    </div>
  );
};

export default ExamLobby;
