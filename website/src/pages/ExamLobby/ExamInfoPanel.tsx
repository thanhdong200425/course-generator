import React from "react";
import { useTranslation } from "react-i18next";
import type { ExamLobbyData } from "./examLobby.types";

interface ExamInfoPanelProps {
  exam: ExamLobbyData;
}

const StatusBadge = ({ status }: { status: ExamLobbyData["status"] }) => {
  const { t } = useTranslation();
  const isOpen = status === "OPEN";
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full"
      style={{
        background: isOpen ? "rgba(40,167,69,0.1)" : "rgba(220,53,69,0.1)",
        color: isOpen ? "#1E8A3B" : "#B91C1C",
      }}
    >
      <span
        className="w-[6px] h-[6px] rounded-full"
        style={{ background: isOpen ? "#28A745" : "#DC3545" }}
      />
      {t(`examLobby.status.${status}`)}
    </span>
  );
};

const CodeBadge = ({ code }: { code: string }) => (
  <span
    className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full"
    style={{ background: "rgba(0,86,210,0.08)", color: "#0056D2" }}
  >
    <span className="w-[6px] h-[6px] rounded-full bg-[#0056D2]" />
    {code}
  </span>
);

export const ExamInfoPanel: React.FC<ExamInfoPanelProps> = ({ exam }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col h-full p-8">
      {/* Top badges */}
      <div className="flex items-center justify-between mb-5">
        <CodeBadge code={exam.code} />
        <StatusBadge status={exam.status} />
      </div>

      {/* Exam title */}
      <h2
        className="font-bold text-[#1A1D23] mb-4"
        style={{ fontSize: 22, letterSpacing: "-0.4px", lineHeight: "1.3" }}
      >
        {exam.title}
      </h2>

      {/* Subject chip */}
      <div className="mb-6">
        <span
          className="inline-block text-[13px] font-medium text-[#5C6070] px-3 py-1 rounded-lg"
          style={{
            background: "#F4F5F7",
            border: "1px solid #E4E5E9",
          }}
        >
          {exam.subject} · {exam.grade}
        </span>
      </div>

      {/* Divider */}
      <div className="h-px bg-[#ECEDEF] mb-6" />

      {/* Stats */}
      <div
        className="rounded-xl p-4 flex gap-6"
        style={{
          background: "#F8F9FC",
          border: "1px solid #ECEDEF",
        }}
      >
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9295A0]">
            {t("examLobby.info.questionsLabel")}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-[26px] font-bold text-[#1A1D23]" style={{ letterSpacing: "-0.5px" }}>
              {exam.questionCount}
            </span>
            <span className="text-[13px] text-[#9295A0] font-medium">{t("examLobby.info.questionsUnit")}</span>
          </div>
        </div>

        <div className="w-px bg-[#E4E5E9]" />

        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9295A0]">
            {t("examLobby.info.timeLimitLabel")}
          </span>
          <div className="flex items-baseline gap-1">
            {exam.timeLimitMinutes ? (
              <>
                <span className="text-[26px] font-bold text-[#1A1D23]" style={{ letterSpacing: "-0.5px" }}>
                  {exam.timeLimitMinutes}
                </span>
                <span className="text-[13px] text-[#9295A0] font-medium">{t("examLobby.info.minutesUnit")}</span>
              </>
            ) : (
              <span className="text-[18px] font-bold text-[#1A1D23] mt-1">{t("examLobby.info.noLimit")}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
