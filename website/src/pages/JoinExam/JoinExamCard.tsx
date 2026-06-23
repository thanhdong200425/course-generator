import React, { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { InviteCodeInput } from "./InviteCodeInput";
import { authService } from "../../services/auth.service";

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LinkIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
    <path d="M6.5 9.5a3.536 3.536 0 0 0 5 0l2-2a3.536 3.536 0 0 0-5-5L7.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.5 6.5a3.536 3.536 0 0 0-5 0l-2 2a3.536 3.536 0 0 0 5 5L8.5 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const JoinExamCard: React.FC = () => {
  const { t } = useTranslation();
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const { code: urlCode } = useParams();

  useEffect(() => {
    if (urlCode) {
      setCode(urlCode);
    }
  }, [urlCode]);

  const isFilled = code.replace("-", "").length === 8;

  const handleJoin = () => {
    if (!isFilled) return;

    // Only authenticated students can join. Send unauthenticated visitors to
    // sign in first, then bounce them back to the lobby for this code.
    if (!authService.isAuthenticated()) {
      const target = `/exam-lobby?code=${encodeURIComponent(code)}`;
      navigate(`/login?role=student&redirect=${encodeURIComponent(target)}`);
      return;
    }

    navigate("/exam-lobby", { state: { code } });
  };

  return (
    <div
      className="w-full max-w-[480px] bg-white rounded-[24px] px-10 py-11"
      style={{
        boxShadow:
          "0 4px 6px rgba(0,0,0,0.04), 0 16px 40px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,0,0,0.05)",
      }}
    >
      {/* Header */}
      <div className="mb-8">
        <p
          className="text-[12px] font-semibold tracking-widest uppercase mb-2.5"
          style={{ color: "#0056D2", letterSpacing: "0.1em" }}
        >
          {t("joinExam.eyebrow")}
        </p>
        <h1
          className="font-bold text-[#1A1D23] mb-2.5"
          style={{ fontSize: 30, letterSpacing: "-0.5px", lineHeight: "1.25" }}
        >
          {t("joinExam.title")}
        </h1>
        <p className="text-[15px] text-[#6B7180] leading-[1.55]">
          {t("joinExam.subtitle")}
        </p>
      </div>

      {/* Input */}
      <div className="mb-6">
        <InviteCodeInput value={code} onChange={setCode} />
      </div>

      {/* CTA */}
      <Button
        onPress={handleJoin}
        isDisabled={!isFilled}
        className="w-full h-[52px] text-[15px] font-semibold text-white rounded-xl transition-all duration-200"
        style={{
          background: isFilled
            ? "linear-gradient(135deg, #0056D2 0%, #0044A8 100%)"
            : "#C4C7CF",
          boxShadow: isFilled
            ? "0 2px 4px rgba(0,0,0,0.1), 0 6px 16px rgba(0,86,210,0.35)"
            : "none",
          letterSpacing: "-0.1px",
        }}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {t("joinExam.submit")}
          <ArrowRightIcon />
        </span>
      </Button>

      {/* Divider */}
      <div className="my-6 h-px bg-[#ECEDEF]" />

      {/* Direct link hint */}
      <div className="flex justify-center">
        <div className="inline-flex items-start gap-2 max-w-[360px]">
          <span className="shrink-0 mt-0.5 text-[#9295A0]">
            <LinkIcon />
          </span>
          <p className="text-[13.5px] text-[#9295A0] leading-[1.5]">
            {t("joinExam.directLinkHint")}
          </p>
        </div>
      </div>
    </div>
  );
};
