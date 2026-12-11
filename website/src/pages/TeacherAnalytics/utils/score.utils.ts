import type { TFunction } from "i18next";

/** Score helpers for 0–10 scale */

export function avgScore(scores: (number | null)[]): number {
  const valid = scores.filter((s): s is number => s != null);
  if (!valid.length) return 0;
  const sum = valid.reduce((a, b) => a + b, 0);
  return Math.round((sum / valid.length) * 10) / 10;
}

export function fmtTime(secs: number): string {
  return `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
}

export function scoreColor(score: number): string {
  if (score >= 8) return "#16a34a";
  if (score >= 6) return "#0056D2";
  if (score >= 4) return "#f59e0b";
  return "#ef4444";
}

export function scoreBg(score: number): string {
  if (score >= 8) return "#f0fdf4";
  if (score >= 6) return "#eff6ff";
  if (score >= 4) return "#fffbeb";
  return "#fef2f2";
}

export function scoreBorder(score: number): string {
  if (score >= 8) return "#bbf7d0";
  if (score >= 6) return "#bfdbfe";
  if (score >= 4) return "#fde68a";
  return "#fecaca";
}

export function formatScore(score: number | null): string {
  if (score == null) return "—";
  return `${Math.round(score * 10) / 10}/10`;
}

export function subjectLabel(
  subjectName: string | null,
  grade: number | null,
  t: TFunction,
): string {
  if (!subjectName) return t("teacherAnalytics.subject.general");
  return grade != null
    ? t("teacherAnalytics.subject.withGrade", { subject: subjectName, grade })
    : subjectName;
}
