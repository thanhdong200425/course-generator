import type { AdminAlertKey } from '@/types/models/admin-alerts.model';

export interface AdminAlertItem {
  key: AdminAlertKey;
  label: string;
  description: string;
}

export const ADMIN_ALERT_ITEMS: AdminAlertItem[] = [
  {
    key: 'TEACHER_QUOTA_EXHAUSTED',
    label: 'Teacher quota exhausted',
    description: 'Alert when a teacher reaches their monthly AI credit limit.',
  },
  {
    key: 'GENERATION_JOB_FAILED',
    label: 'Generation job failed',
    description: 'Alert when AI question generation fails for a teacher.',
  },
];
