import type { ActivityPrefKey } from '@/types/models/activity-prefs.model';

export interface ActivityPrefConfigItem {
  key: ActivityPrefKey;
  /** i18n key resolved with t() at the render site (PrefToggleRow). */
  labelKey: string;
  /** i18n key resolved with t() at the render site (PrefToggleRow). */
  descriptionKey: string;
  group: 'feed' | 'attention';
}

export const ACTIVITY_PREF_ITEMS: ActivityPrefConfigItem[] = [
  {
    key: 'EXAM_GENERATED',
    labelKey: 'settings.prefs.EXAM_GENERATED.label',
    descriptionKey: 'settings.prefs.EXAM_GENERATED.description',
    group: 'feed',
  },
  {
    key: 'EXAM_FAILED',
    labelKey: 'settings.prefs.EXAM_FAILED.label',
    descriptionKey: 'settings.prefs.EXAM_FAILED.description',
    group: 'feed',
  },
  {
    key: 'EXAM_REVIEW_PENDING',
    labelKey: 'settings.prefs.EXAM_REVIEW_PENDING.label',
    descriptionKey: 'settings.prefs.EXAM_REVIEW_PENDING.description',
    group: 'feed',
  },
  {
    key: 'SESSION_SUBMISSION',
    labelKey: 'settings.prefs.SESSION_SUBMISSION.label',
    descriptionKey: 'settings.prefs.SESSION_SUBMISSION.description',
    group: 'feed',
  },
  {
    key: 'PDF_UPLOAD',
    labelKey: 'settings.prefs.PDF_UPLOAD.label',
    descriptionKey: 'settings.prefs.PDF_UPLOAD.description',
    group: 'feed',
  },
  {
    key: 'CREDIT_USAGE',
    labelKey: 'settings.prefs.CREDIT_USAGE.label',
    descriptionKey: 'settings.prefs.CREDIT_USAGE.description',
    group: 'feed',
  },
  {
    key: 'CREDIT_WARNING',
    labelKey: 'settings.prefs.CREDIT_WARNING.label',
    descriptionKey: 'settings.prefs.CREDIT_WARNING.description',
    group: 'attention',
  },
  {
    key: 'CREDIT_BLOCKED',
    labelKey: 'settings.prefs.CREDIT_BLOCKED.label',
    descriptionKey: 'settings.prefs.CREDIT_BLOCKED.description',
    group: 'attention',
  },
];
