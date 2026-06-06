import type { TeacherCreditApiItem } from '@/types/models/credits.model';

export type CreditStatus = 'ok' | 'warning' | 'blocked';

/** API teacher summary + a UI-assigned avatar gradient. */
export interface Teacher extends TeacherCreditApiItem {
  clr: string;
}

export interface CallLog {
  id: string;
  date: Date;
  promptTokens: number;
  completionTokens: number;
  cost: number;
}
