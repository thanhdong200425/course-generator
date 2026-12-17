import type { TFunction } from "i18next"

// Score helpers for the 0–10 scale. Shared by /analytics and /analytics/:sessionId.

/** Pass mark used by the "pass rate" stat. */
export const PASS_SCORE = 6

export type ScoreTone = "success" | "primary" | "warning" | "destructive" | "muted"

/** Tone of a score: ≥ 8 green, ≥ 6 blue, ≥ 4 amber, else red. No score = muted. */
export function scoreTone(score: number | null | undefined): ScoreTone {
  if (score == null) return "muted"
  if (score >= 8) return "success"
  if (score >= PASS_SCORE) return "primary"
  if (score >= 4) return "warning"
  return "destructive"
}

/** Tailwind classes for each tone. Tokens only (no hex). */
export const TONE_TEXT: Record<ScoreTone, string> = {
  success: "text-success",
  primary: "text-primary",
  warning: "text-warning",
  destructive: "text-destructive",
  muted: "text-muted-foreground",
}

export const TONE_PILL: Record<ScoreTone, string> = {
  success: "bg-success-soft text-success",
  primary: "bg-accent text-accent-foreground",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-destructive-soft text-destructive",
  muted: "bg-muted text-muted-foreground",
}

/** Solid fill for a progress bar. */
export const TONE_BAR: Record<ScoreTone, string> = {
  success: "bg-success",
  primary: "bg-primary",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground",
}

/** CSS color for chart fills (Recharts reads CSS variables). */
export const TONE_FILL: Record<ScoreTone, string> = {
  success: "var(--success)",
  primary: "var(--primary)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
  muted: "var(--muted-foreground)",
}

/** A number with at most 1 decimal, in the app language ("7,5" in vi, "7.5" in en). */
export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)
}

/** "7,5/10", or "—" when there is no score. */
export function formatScore(score: number | null | undefined, locale: string): string {
  if (score == null) return "—"
  return `${formatNumber(Math.round(score * 10) / 10, locale)}/10`
}

/** "5,2–9/10" for a min and max score, or "—". */
export function formatScoreRange(min: number | null, max: number | null, locale: string): string {
  if (min == null || max == null) return "—"
  return `${formatNumber(Math.round(min * 10) / 10, locale)}–${formatScore(max, locale)}`
}

/** Seconds as "m:ss" (or "h:mm:ss"). Same in every language. */
export function formatDuration(totalSecs: number): string {
  const secs = Math.max(0, Math.round(totalSecs))
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = String(secs % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

/** Mean of the scores that exist, rounded to 1 decimal. Null when there is none. */
export function averageScore(scores: (number | null)[]): number | null {
  const valid = scores.filter((s): s is number => s != null)
  if (!valid.length) return null
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10
}

/** "Toán · Khối 10", "Toán", or "Tổng quát" when the exam has no subject. */
export function subjectLabel(subjectName: string | null, grade: number | null, t: TFunction): string {
  if (!subjectName) return t("teacherAnalytics.subject.general")
  return grade != null ? t("teacherAnalytics.subject.withGrade", { subject: subjectName, grade }) : subjectName
}
