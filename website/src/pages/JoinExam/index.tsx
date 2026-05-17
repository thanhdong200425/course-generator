import { JoinExamNavbar } from "./JoinExamNavbar";
import { JoinExamCard } from "./JoinExamCard";

const JoinExam = () => {
  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(145deg, #DDE8F5 0%, #E8EFF9 40%, #EFF3FB 70%, #E4EDF7 100%)",
      }}
    >
      {/* Subtle radial highlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(255,255,255,0.55) 0%, transparent 70%)",
        }}
      />

      <JoinExamNavbar />

      <main className="relative z-10 w-full flex items-center justify-center px-4">
        <JoinExamCard />
      </main>
    </div>
  );
};

export default JoinExam;
