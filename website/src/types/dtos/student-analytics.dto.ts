export type StudentAnalyticsRange = '7d' | '30d' | '3m' | 'all';

export interface StudentAnalyticsMetrics {
  studentName: string;
  hasData: boolean;
  averageScore: number | null;
  averageScoreDelta: number | null;
  highestScore: number | null;
  highestScoreExamTitle: string | null;
  avgCompletionMinutes: number | null;
  avgCompletionDeltaMinutes: number | null;
  accuracyRate: number | null;
  accuracyRateDelta: number | null;
}

export interface ScoreHistoryPoint {
  date: string;
  score: number;
}

export type ScoreHistoryByRange = Record<
  StudentAnalyticsRange,
  ScoreHistoryPoint[]
>;

export interface StudentScoreHistoryResponse {
  scoreHistory: ScoreHistoryByRange;
}

export interface TestComparisonAttempt {
  n: number;
  date: string;
  score: number;
  time: number;
  accuracy: number;
  submissionId: string;
  sessionId: string;
}

export interface TestComparisonTest {
  examId: string;
  name: string;
  attemptCount: number;
  bestScore: number;
  attempts: TestComparisonAttempt[];
}

export interface StudentTestComparisonResponse {
  tests: TestComparisonTest[];
  defaultExamId: string | null;
}

export type StudentMyTestStatus = 'completed' | 'in-progress';
export type StudentMyTestDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface StudentMyTestItem {
  sessionId: string;
  examId: string;
  title: string;
  subject: string;
  status: StudentMyTestStatus;
  durationSecs: number | null;
  questions: number;
  timeLimit: number | null;
  attempts: number;
  bestScore: number | null;
  difficulty: StudentMyTestDifficulty;
  assignedBy: string;
}

export interface StudentMyTestsResponse {
  tests: StudentMyTestItem[];
  totalCount: number;
  inProgressCount: number;
}

export interface StudentTestResultQuestion {
  n: number;
  text: string;
  studentAnswer: string;
  correctAnswer: string;
  correct: boolean;
}

export interface StudentTestResult {
  sessionId: string;
  examId: string;
  title: string;
  subject: string;
  difficulty: StudentMyTestDifficulty;
  assignedBy: string;
  questionCount: number;
  timeLimitMins: number | null;
  durationSecs: number | null;
  score: number | null;
  totalCorrect: number | null;
  totalQuestions: number;
  submitted: boolean;
  passed: boolean;
  teacherFeedback: string | null;
  items: StudentTestResultQuestion[];
}
