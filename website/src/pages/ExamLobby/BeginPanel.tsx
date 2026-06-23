import React, { useState, useEffect } from "react";
import { Button, toast } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { ExamLobbyData } from "./examLobby.types";
import { storage } from "../../utils/storage.utils";
import { useStartExamSessionMutation } from "../../services/exam-session.service";


interface BeginPanelProps {
  exam: ExamLobbyData;
}

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = ({ color = "#28A745" }: { color?: string }) => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0 }}>
    <path d="M2.5 6.5l2.5 2.5 5.5-5.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const WarnIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0 }}>
    <path d="M6.5 1.5l5 9H1.5l5-9z" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6.5 5.5v2.5M6.5 9.5v.5" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const TimerIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="7" cy="7" r="5.5" stroke="#9295A0" strokeWidth="1.3" />
    <path d="M7 4.5V7l1.5 1.5" stroke="#9295A0" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface RuleRowProps {
  icon: React.ReactNode;
  text: string;
}

const RuleRow: React.FC<RuleRowProps> = ({ icon, text }) => (
  <div className="flex items-center gap-3 py-3 px-3.5">
    {icon}
    <span className="text-[13.5px] text-[#3D4150] leading-[1.4]">{text}</span>
  </div>
);

export const BeginPanel: React.FC<BeginPanelProps> = ({ exam }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const { mutate: startExam, isPending } = useStartExamSessionMutation({
    onSuccess: (data) => {
      toast.success(t("examLobby.toast.started"));
      navigate("/take-exam", {
        state: {
          code: exam.code,
          studentName: name.trim(),
          sessionId: exam.id,
          submissionId: data.submissionId,
          questions: data.questions,
          timeLimitMins: data.timeLimitMins,
        }
      });
    },
    onError: (error: any) => {
      // Backend rejects non-student accounts with a 403 (RolesGuard).
      if (error.response?.status === 403) {
        toast.danger(t("examLobby.toast.studentsOnly"));
        return;
      }
      const message = error.response?.data?.message || t("examLobby.toast.startFailed");
      toast.danger(message);
    }
  });

  useEffect(() => {
    // Automatically get the name of the logged-in account
    const user = storage.get<{ id: string; name: string }>("graduation_current_user");
    if (user?.name) {
      setName(user.name);
    }
  }, []);

  const canBegin = name.trim().length > 0;

  const handleBegin = () => {
    if (!canBegin) return;

    if (!exam.id) {
      toast.danger(t("examLobby.toast.sessionIdMissing"));
      return;
    }

    startExam(exam.id);
  };

  return (
    <div className="flex flex-col h-full p-8">
      {/* Heading */}
      <div className="mb-6">
        <h2
          className="font-bold text-[#1A1D23] mb-1.5"
          style={{ fontSize: 22, letterSpacing: "-0.4px" }}
        >
          {t("examLobby.begin.heading")}
        </h2>
        <p className="text-[13.5px] text-[#6B7180] leading-[1.5]">
          {t("examLobby.begin.subheading")}
        </p>
      </div>

      {/* Rules checklist */}
      <div
        className="rounded-xl mb-6 divide-y divide-[#F0F1F4]"
        style={{ background: "#F8F9FC", border: "1px solid #ECEDEF" }}
      >
        <RuleRow
          icon={<CheckIcon />}
          text={t("examLobby.rules.questions", { count: exam.questionCount })}
        />
        <RuleRow
          icon={<CheckIcon />}
          text={t("examLobby.rules.timer", { count: exam.timeLimitMinutes })}
        />
        <RuleRow
          icon={<WarnIcon />}
          text={t("examLobby.rules.oneAttempt")}
        />
      </div>

      {/* Name input */}
      <div className="mb-5">
        <label className="block text-[13px] font-medium text-[#3D4150] mb-2">
          {t("examLobby.begin.nameLabel")}
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("examLobby.begin.namePlaceholder")}
          className="w-full h-[44px] rounded-xl px-4 text-[14px] text-[#1A1D23] placeholder:text-[#C4C7CF] outline-none transition-all duration-150"
          style={{
            boxShadow: name.trim()
              ? "0 0 0 2px #0056D2"
              : "0 0 0 1px #D8DAE0, 0 1px 3px rgba(0,0,0,0.06)",
            background: "#fff",
            border: "none",
          }}
          onFocus={(e) => {
            e.currentTarget.style.boxShadow = "0 0 0 2px #0056D2";
          }}
          onBlur={(e) => {
            if (!e.currentTarget.value.trim()) {
              e.currentTarget.style.boxShadow =
                "0 0 0 1px #D8DAE0, 0 1px 3px rgba(0,0,0,0.06)";
            }
          }}
        />
      </div>

      {/* CTA */}
      <Button
        onPress={handleBegin}
        isDisabled={!canBegin || isPending}
        className="w-full h-[48px] text-[14.5px] font-semibold text-white rounded-xl transition-all duration-200"
        style={{
          background: canBegin
            ? "linear-gradient(135deg, #0056D2 0%, #0044A8 100%)"
            : "#C4C7CF",
          boxShadow: canBegin
            ? "0 2px 4px rgba(0,0,0,0.1), 0 6px 16px rgba(0,86,210,0.35)"
            : "none",
          letterSpacing: "-0.1px",
        }}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {isPending ? t("examLobby.begin.starting") : t("examLobby.begin.cta")}
          <ArrowRightIcon />
        </span>
      </Button>

      {/* Footer note */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
        <TimerIcon />
        <p className="text-[12px] text-[#9295A0] text-center leading-[1.5]">
          {t("examLobby.begin.timerNote")}
        </p>
      </div>
    </div>
  );
};
