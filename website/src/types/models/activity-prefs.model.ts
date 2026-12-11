/** Activity types teachers can show or hide on the Notifications page. */
export const ACTIVITY_PREF_KEYS = [
  'EXAM_GENERATED',
  'EXAM_FAILED',
  'EXAM_REVIEW_PENDING',
  'SESSION_SUBMISSION',
  'PDF_UPLOAD',
  'CREDIT_USAGE',
  'CREDIT_WARNING',
  'CREDIT_BLOCKED',
] as const;

export type ActivityPrefKey = (typeof ACTIVITY_PREF_KEYS)[number];

export type ActivityVisibilityPrefs = Record<ActivityPrefKey, boolean>;
