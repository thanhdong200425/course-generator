import type { ActivityPrefKey } from '@/types/models/activity-prefs.model';

export interface ActivityPrefConfigItem {
  key: ActivityPrefKey;
  label: string;
  description: string;
  group: 'feed' | 'attention';
}

export const ACTIVITY_PREF_ITEMS: ActivityPrefConfigItem[] = [
  {
    key: 'EXAM_GENERATED',
    label: 'Exam generation complete',
    description: 'When the question pipeline finishes successfully',
    group: 'feed',
  },
  {
    key: 'EXAM_FAILED',
    label: 'Exam generation failed',
    description: 'Failed jobs and validation errors',
    group: 'feed',
  },
  {
    key: 'EXAM_REVIEW_PENDING',
    label: 'Questions pending review',
    description: 'Draft questions that need your approval',
    group: 'feed',
  },
  {
    key: 'SESSION_SUBMISSION',
    label: 'Student submissions',
    description: 'When students submit an exam session',
    group: 'feed',
  },
  {
    key: 'PDF_UPLOAD',
    label: 'Textbook uploads',
    description: 'PDF indexed or processing failed in Upload Hub',
    group: 'feed',
  },
  {
    key: 'CREDIT_USAGE',
    label: 'AI credit usage',
    description: 'Per-run token usage after generation',
    group: 'feed',
  },
  {
    key: 'CREDIT_WARNING',
    label: 'AI credit warning',
    description: 'Shown in Needs attention when quota is running low',
    group: 'attention',
  },
  {
    key: 'CREDIT_BLOCKED',
    label: 'AI credits exhausted',
    description: 'Shown in Needs attention when monthly quota is reached',
    group: 'attention',
  },
];
