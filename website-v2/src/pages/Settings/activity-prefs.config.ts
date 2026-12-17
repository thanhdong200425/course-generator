import type { ActivityPrefKey } from "@/types/models/activity-prefs.model"

export interface ActivityPrefConfigItem {
  key: ActivityPrefKey
  /** i18n key, translated where the row renders. */
  labelKey: string
  /** i18n key, translated where the row renders. */
  descriptionKey: string
  group: "feed" | "attention"
}

/** The activity types a teacher can show or hide on Notifications, in display order. */
export const ACTIVITY_PREF_ITEMS: ActivityPrefConfigItem[] = (
  [
    ["EXAM_GENERATED", "feed"],
    ["EXAM_FAILED", "feed"],
    ["EXAM_REVIEW_PENDING", "feed"],
    ["SESSION_SUBMISSION", "feed"],
    ["PDF_UPLOAD", "feed"],
    ["CREDIT_USAGE", "feed"],
    ["CREDIT_WARNING", "attention"],
    ["CREDIT_BLOCKED", "attention"],
  ] as const
).map(([key, group]) => ({
  key,
  labelKey: `settings.prefs.${key}.label`,
  descriptionKey: `settings.prefs.${key}.description`,
  group,
}))
