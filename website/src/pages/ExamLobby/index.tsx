import { useLocation, useNavigate } from "react-router-dom";
import { JoinExamNavbar } from "../JoinExam/JoinExamNavbar";
import { ExamInfoPanel } from "./ExamInfoPanel";
import { BeginPanel } from "./BeginPanel";
import { getMockExam } from "./examLobby.types";

const ExamLobby = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const code: string = (location.state as { code?: string })?.code ?? "MATH-4821";
  const exam = getMockExam(code);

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
              <ExamInfoPanel exam={exam} />
            </div>

            {/* Right: begin form */}
            <BeginPanel exam={exam} />
          </div>
        </div>

        {/* Back link */}
        <button
          onClick={() => navigate("/join")}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[12.5px] text-[#9295A0] hover:text-[#5C6070] transition-colors"
        >
          ← Back to code entry
        </button>
      </main>
    </div>
  );
};

export default ExamLobby;
