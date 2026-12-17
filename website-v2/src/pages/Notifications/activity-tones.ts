import { AlertCircle, Ban, CheckCircle2, Coins, FileText, TriangleAlert, Upload, Users, type IconComponent } from "@/components/icons"
import type { ActivityFilter, ActivityType } from "@/types/models/notification.model"

/** Severity of a "Cần chú ý" item and the color of every activity row. */
export type Tone = "destructive" | "warning" | "primary" | "success" | "neutral"

/** Soft tile background + icon color, from design tokens only. */
export const TONE_TILE: Record<Tone, string> = {
  destructive: "bg-destructive-soft text-destructive",
  warning: "bg-warning-soft text-warning",
  primary: "bg-accent text-accent-foreground",
  success: "bg-success-soft text-success",
  neutral: "bg-muted text-muted-foreground",
}

interface TypeStyle {
  icon: IconComponent
  tone: Tone
  chipKey: string
}

export const ACTIVITY_TYPE_STYLE: Record<ActivityType, TypeStyle> = {
  EXAM_GENERATED: { icon: CheckCircle2, tone: "success", chipKey: "notifications.chip.exam" },
  EXAM_FAILED: { icon: AlertCircle, tone: "destructive", chipKey: "notifications.chip.exam" },
  EXAM_REVIEW_PENDING: { icon: FileText, tone: "warning", chipKey: "notifications.chip.review" },
  SESSION_SUBMISSION: { icon: Users, tone: "primary", chipKey: "notifications.chip.session" },
  SESSION_STARTED: { icon: Users, tone: "primary", chipKey: "notifications.chip.session" },
  CREDIT_WARNING: { icon: TriangleAlert, tone: "warning", chipKey: "notifications.chip.credit" },
  CREDIT_BLOCKED: { icon: Ban, tone: "destructive", chipKey: "notifications.chip.credit" },
  PDF_UPLOAD: { icon: Upload, tone: "neutral", chipKey: "notifications.chip.upload" },
  CREDIT_USAGE: { icon: Coins, tone: "primary", chipKey: "notifications.chip.credit" },
}

/** Severity in the "Cần chú ý" strip. Same groups as the old app: failed / blocked = red, review / warning = amber, else blue. */
export function attentionTone(type: ActivityType): Tone {
  if (type === "EXAM_FAILED" || type === "CREDIT_BLOCKED") return "destructive"
  if (type === "EXAM_REVIEW_PENDING" || type === "CREDIT_WARNING") return "warning"
  return "primary"
}

export const ACTIVITY_FILTERS: { id: ActivityFilter; labelKey: string }[] = [
  { id: "all", labelKey: "notifications.filters.all" },
  { id: "exam", labelKey: "notifications.filters.exam" },
  { id: "session", labelKey: "notifications.filters.session" },
  { id: "upload", labelKey: "notifications.filters.upload" },
  { id: "credit", labelKey: "notifications.filters.credit" },
]
