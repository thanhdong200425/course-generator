import React, { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { useTranslation } from "react-i18next";
import TestMakerLogo from "@/components/common/TestMakerLogo";

interface TakeExamHeaderProps {
  title: string;
  timeLimitSeconds: number;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M7 4.5V7l1.5 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const TakeExamHeader: React.FC<TakeExamHeaderProps> = ({
  title,
  timeLimitSeconds,
  onSubmit,
  isSubmitting = false,
}) => {
  const { t } = useTranslation();
  const [remaining, setRemaining] = useState(timeLimitSeconds);
  const isLow = remaining <= 300; // last 5 minutes

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => setRemaining((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  return (
    <header
      className="flex items-center justify-between px-6 h-[56px] bg-white flex-shrink-0"
      style={{ borderBottom: "1px solid #ECEDEF" }}
    >
      {/* Left: logo + divider + title */}
      <div className="flex items-center gap-0 min-w-0">
        <TestMakerLogo />
        <div className="w-px h-5 bg-[#E4E5E9] mx-4 flex-shrink-0" />
        <span
          className="text-[13.5px] font-medium text-[#3D4150] truncate max-w-[280px]"
          style={{ letterSpacing: "-0.1px" }}
        >
          {title}
        </span>
      </div>

      {/* Center: timer */}
      <div
        className="flex items-center gap-2 px-4 h-[34px] rounded-full font-semibold text-[15px] tabular-nums flex-shrink-0"
        style={{
          background: isLow ? "rgba(220,53,69,0.07)" : "rgba(0,86,210,0.07)",
          color: isLow ? "#DC3545" : "#0056D2",
          border: `1px solid ${isLow ? "rgba(220,53,69,0.2)" : "rgba(0,86,210,0.18)"}`,
          letterSpacing: "0.02em",
        }}
      >
        <ClockIcon />
        {formatTime(remaining)}
      </div>

      {/* Right: progress + submit */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <Button
          onPress={onSubmit}
          isDisabled={isSubmitting}
          className="h-[34px] px-5 text-[13.5px] font-semibold text-white rounded-full"
          style={{
            background: "linear-gradient(135deg, #0056D2 0%, #0044A8 100%)",
            boxShadow: "0 2px 8px rgba(0,86,210,0.3)",
            letterSpacing: "-0.1px",
          }}
        >
          <span className="inline-flex items-center justify-center gap-1.5">
            {isSubmitting ? t("takeExam.submitting") : t("takeExam.submit")}
            {!isSubmitting && <ArrowRightIcon />}
          </span>
        </Button>
      </div>
    </header>
  );
};
