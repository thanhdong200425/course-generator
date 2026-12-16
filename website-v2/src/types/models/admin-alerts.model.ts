export const ADMIN_ALERT_KEYS = [
  'TEACHER_QUOTA_EXHAUSTED',
  'GENERATION_JOB_FAILED',
] as const;

export type AdminAlertKey = (typeof ADMIN_ALERT_KEYS)[number];

export type AdminAlertPrefs = Record<AdminAlertKey, boolean>;
