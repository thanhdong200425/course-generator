// Response shapes from the NestJS AdminCreditsController (/admin/credits/*).

export interface TeacherCreditApiItem {
  id: string;
  name: string;
  email: string;
  /** Effective monthly quota in credits (1 credit = 1,000 tokens). */
  quota: number;
  /** Credits consumed this month = floor(totalTokens / 1000). */
  used: number;
  promptTokens: number;
  completionTokens: number;
  /** USD cost this month. */
  cost: number;
}

export interface CreditLogApiItem {
  id: string;
  createdAt: string;
  promptTokens: number;
  completionTokens: number;
  cost: number;
}

export interface GlobalCreditSettings {
  defaultQuota: number;
  alertThresholdPct: number;
}
