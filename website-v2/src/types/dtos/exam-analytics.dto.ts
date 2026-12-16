export interface SessionAnalyticsSummary {
  sessionId: string;
  examId: string;
  title: string;
  subjectName: string | null;
  grade: number | null;
  questionCount: number;
  inviteCode: string;
  status: string;
  createdAt: string;
  submittedCount: number;
  startedCount: number;
  avgScore: number | null;
  minScore: number | null;
  maxScore: number | null;
}

export interface AnalyticsOverviewTotals {
  submittedCount: number;
  startedCount: number;
  avgScore: number | null;
  sessionCount: number;
}

export interface AnalyticsOverviewResponse {
  sessions: SessionAnalyticsSummary[];
  totals: AnalyticsOverviewTotals;
}

export interface SubmissionAnswer {
  orderIndex: number;
  questionId: string;
  isCorrect: boolean;
}

export interface SessionSubmissionAnalytics {
  id: string;
  studentId: string;
  studentName: string;
  score: number | null;
  totalCorrect: number | null;
  totalQuestions: number;
  startedAt: string;
  submittedAt: string | null;
  timeSecs: number;
  answers: SubmissionAnswer[];
}

export interface QuestionAccuracy {
  orderIndex: number;
  questionId: string;
  correctRate: number;
}

export interface SessionAnalyticsDetail extends SessionAnalyticsSummary {
  submissions: SessionSubmissionAnalytics[];
  questionAccuracy: QuestionAccuracy[];
}
