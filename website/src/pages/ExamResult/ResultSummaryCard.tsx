import React from "react";
import { useTranslation } from "react-i18next";
import type { ExamResultData } from "./examResult.types";

interface ResultSummaryCardProps {
  result: ExamResultData;
}

interface StatCellProps {
  label: string;
  value: string | number;
  valueColor?: string;
}

const StatCell: React.FC<StatCellProps> = ({ label, value, valueColor = "#1A1D23" }) => (
  <div className="flex-1 flex flex-col items-center gap-1 px-4 py-1">
    <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9295A0]">
      {label}
    </span>
    <span className="text-[22px] font-bold tabular-nums" style={{ color: valueColor, letterSpacing: "-0.5px" }}>
      {value}
    </span>
  </div>
);

export const ResultSummaryCard: React.FC<ResultSummaryCardProps> = ({ result }) => {
  const { t } = useTranslation();

  return (
    <div
      className="w-full bg-white rounded-2xl px-8 py-8 text-center"
      style={{
        boxShadow:
          "0 4px 6px rgba(0,0,0,0.04), 0 16px 40px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.05)",
      }}
    >
      <p
        className="text-[11px] font-semibold tracking-widest uppercase mb-3"
        style={{ color: "#0056D2", letterSpacing: "0.1em" }}
      >
        {t("examResult.examComplete")}
      </p>

      <h1
        className="font-bold text-[#1A1D23] mb-3"
        style={{ fontSize: 26, letterSpacing: "-0.5px", lineHeight: 1.25 }}
      >
        {result.title}
      </h1>

      <span
        className="inline-block text-[13px] font-medium text-[#5C6070] px-3 py-1 rounded-lg mb-6"
        style={{ background: "#F4F5F7", border: "1px solid #E4E5E9" }}
      >
        {result.subject} · {result.grade}
      </span>

      <div className="mb-1">
        <span
          className="text-[48px] font-bold text-[#1A1D23] tabular-nums"
          style={{ letterSpacing: "-1px", lineHeight: 1 }}
        >
          {result.correctCount}
        </span>
        <span className="text-[28px] font-medium text-[#9295A0]"> / {result.totalQuestions}</span>
      </div>

      <p className="text-[22px] font-bold mb-8" style={{ color: "#28A745" }}>
        {result.scorePercent}%
      </p>

      <div
        className="flex items-stretch rounded-xl py-4"
        style={{ background: "#F8F9FC", border: "1px solid #ECEDEF" }}
      >
        <StatCell label={t("examResult.summary.correct")} value={result.correctCount} valueColor="#28A745" />
        <div className="w-px bg-[#E4E5E9] self-stretch my-1" />
        <StatCell label={t("examResult.summary.incorrect")} value={result.incorrectCount} valueColor="#DC3545" />
        <div className="w-px bg-[#E4E5E9] self-stretch my-1" />
        <StatCell label={t("examResult.summary.unanswered")} value={result.unansweredCount} />
        <div className="w-px bg-[#E4E5E9] self-stretch my-1" />
        <StatCell label={t("examResult.summary.timeTaken")} value={result.timeTaken} />
      </div>
    </div>
  );
};
