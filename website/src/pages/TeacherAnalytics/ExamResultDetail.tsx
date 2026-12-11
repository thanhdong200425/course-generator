import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, Card, Chip, Skeleton } from "@heroui/react";
import { useSessionAnalyticsQuery } from "../../services/exam-analytics.service";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatRelativeDate } from "../../helpers/date";
import type { SessionSubmissionAnalytics } from "../../types/dtos/exam-analytics.dto";
import {
  avgScore,
  fmtTime,
  formatScore,
  scoreColor,
  subjectLabel,
} from "./utils/score.utils";
import { StatCard } from "./components/StatCard";
import { ScoreHistogram } from "./components/ScoreHistogram";
import { HardestQuestions } from "./components/HardestQuestions";
import { StudentBreakdownPanel } from "./components/StudentBreakdownPanel";

interface Props {
  sessionId: string;
  onBack: () => void;
}

type ScoreColor = "success" | "default" | "warning" | "danger";

function scoreChipColor(score: number): ScoreColor {
  if (score >= 8) return "success";
  if (score >= 6) return "default";
  if (score >= 4) return "warning";
  return "danger";
}

export const ExamResultDetail: React.FC<Props> = ({ sessionId, onBack }) => {
  const { t } = useTranslation();
  const { data: session, isLoading, isError, error } =
    useSessionAnalyticsQuery(sessionId);
  const [selectedSubmission, setSelectedSubmission] =
    useState<SessionSubmissionAnalytics | null>(null);

  const submitted = useMemo(
    () => session?.submissions.filter((s) => s.submittedAt != null) ?? [],
    [session],
  );

  const avg = useMemo(
    () => avgScore(submitted.map((s) => s.score)),
    [submitted],
  );

  const avgT = useMemo(() => {
    if (!submitted.length) return 0;
    return Math.round(
      submitted.reduce((a, s) => a + s.timeSecs, 0) / submitted.length,
    );
  }, [submitted]);

  const passRate = useMemo(() => {
    if (!submitted.length) return 0;
    return Math.round(
      (submitted.filter((s) => (s.score ?? 0) >= 6).length / submitted.length) *
        100,
    );
  }, [submitted]);

  const sorted = useMemo(
    () =>
      [...(session?.submissions ?? [])].sort((a, b) => {
        const sa = a.score ?? -1;
        const sb = b.score ?? -1;
        return sb - sa;
      }),
    [session],
  );

  const toggleSubmission = (s: SessionSubmissionAnalytics) => {
    if (!s.submittedAt) return;
    setSelectedSubmission((prev) => (prev?.id === s.id ? null : s));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-4 w-48 rounded" />
        <Skeleton className="h-32 rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="flex flex-col gap-4">
        <Button variant="ghost" size="sm" onPress={onBack} className="w-fit">
          ← {t("teacherAnalytics.detail.breadcrumb")}
        </Button>
        <p className="text-sm text-gray-500 text-center py-12">
          {isError
            ? t("teacherAnalytics.detail.loadError", {
                message: error?.message ?? t("teacherAnalytics.unknownError"),
              })
            : t("teacherAnalytics.detail.notFound")}
        </p>
      </div>
    );
  }

  const thumbColor = thumbColorFromName(session.subjectName);
  const label = subjectLabel(session.subjectName, session.grade, t);
  const completionPct =
    session.startedCount > 0
      ? Math.round((session.submittedCount / session.startedCount) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Button
          variant="ghost"
          size="sm"
          onPress={onBack}
          className="inline-flex items-center gap-1 text-[#0056D2] px-0 h-auto font-medium hover:bg-transparent hover:underline"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M7.5 2.5L4 6l3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t("teacherAnalytics.detail.breadcrumb")}
        </Button>
        <span>/</span>
        <span className="text-gray-600 truncate max-w-xs">{session.title}</span>
      </div>

      <Card>
        <Card.Content className="px-6 py-5">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-base"
              style={{ background: thumbColor }}
            >
              {(session.subjectName ?? session.title).charAt(0)}
            </div>
            <span className="text-sm text-gray-400">{label}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            {session.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1.5">
            {t("teacherAnalytics.detail.summary", {
              submitted: session.submittedCount,
              started: session.startedCount,
              questions: session.questionCount,
              code: session.inviteCode,
            })}
          </p>
        </Card.Content>
      </Card>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label={t("teacherAnalytics.detail.stats.submissions")}
          value={`${session.submittedCount}/${session.startedCount}`}
          sub={t("teacherAnalytics.detail.stats.completion", { pct: completionPct })}
          color="#0056D2"
        />
        <StatCard
          label={t("teacherAnalytics.stats.avgScore")}
          value={submitted.length ? formatScore(avg) : "—"}
          sub={
            avg >= 7
              ? t("teacherAnalytics.detail.stats.goodPerformance")
              : t("teacherAnalytics.detail.stats.needsAttention")
          }
          color={submitted.length ? scoreColor(avg) : "#1e293b"}
        />
        <StatCard
          label={t("teacherAnalytics.detail.stats.avgTime")}
          value={submitted.length ? fmtTime(avgT) : "—"}
          sub={t("teacherAnalytics.detail.stats.perAttempt")}
          color="#7c3aed"
        />
        <StatCard
          label={t("teacherAnalytics.detail.stats.passRate")}
          value={submitted.length ? `${passRate}%` : "—"}
          sub={t("teacherAnalytics.detail.stats.passRateSub")}
          color={passRate >= 70 ? "#16a34a" : "#f59e0b"}
        />
      </div>

      <div
        className="grid gap-6 items-start"
        style={{
          gridTemplateColumns: selectedSubmission ? "1fr 1fr" : "1.5fr 1fr",
        }}
      >
        <Card className="overflow-hidden">
          <Card.Header className="px-5 py-4 border-b border-gray-100">
            <div>
              <p className="font-semibold text-gray-800 text-sm">
                {t("teacherAnalytics.detail.submissions.title")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {t("teacherAnalytics.detail.submissions.subtitle")}
              </p>
            </div>
          </Card.Header>
          {sorted.length === 0 ? (
            <Card.Content className="px-5 py-12 text-center text-sm text-gray-400">
              {t("teacherAnalytics.detail.submissions.empty")}
            </Card.Content>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {t("teacherAnalytics.detail.submissions.colStudent")}
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {t("teacherAnalytics.detail.submissions.colScore")}
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {t("teacherAnalytics.detail.submissions.colTime")}
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {t("teacherAnalytics.detail.submissions.colSubmitted")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => {
                  const isSelected = selectedSubmission?.id === s.id;
                  const initials = s.studentName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  const canSelect = !!s.submittedAt;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => toggleSubmission(s)}
                      className={`border-b border-gray-50 last:border-0 transition-colors ${
                        canSelect ? "cursor-pointer hover:bg-gray-50" : "opacity-60"
                      }`}
                      style={{ background: isSelected ? "#eff6ff" : undefined }}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar.Root
                            className="w-7 h-7 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, hsl(${s.studentId.charCodeAt(0) % 360}deg 65% 55%), hsl(${(s.studentId.charCodeAt(0) + 40) % 360}deg 65% 45%))`,
                            }}
                          >
                            <Avatar.Fallback className="text-white text-[10px] font-bold bg-transparent">
                              {initials}
                            </Avatar.Fallback>
                          </Avatar.Root>
                          <span className="font-medium text-gray-800 text-sm">
                            {s.studentName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {s.score != null && s.totalCorrect != null ? (
                          <div className="flex items-center gap-2">
                            <span
                              className="font-semibold text-sm"
                              style={{ color: scoreColor(s.score) }}
                            >
                              {s.totalCorrect}/{s.totalQuestions}
                            </span>
                            <Chip
                              color={scoreChipColor(s.score)}
                              variant="soft"
                              size="sm"
                            >
                              {formatScore(s.score)}
                            </Chip>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            {t("teacherAnalytics.detail.submissions.inProgress")}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-400">
                        {fmtTime(s.timeSecs)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-400">
                        {s.submittedAt
                          ? formatRelativeDate(s.submittedAt)
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>

        {selectedSubmission ? (
          <StudentBreakdownPanel
            submission={selectedSubmission}
            onClose={() => setSelectedSubmission(null)}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <ScoreHistogram submissions={session.submissions} />
            <HardestQuestions questionAccuracy={session.questionAccuracy} />
          </div>
        )}
      </div>
    </div>
  );
};
