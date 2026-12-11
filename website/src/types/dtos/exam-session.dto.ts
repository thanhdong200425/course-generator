export interface CreateExamSessionRequest {
  examId: string;
  inviteCode?: string;
  timeLimitMins?: number;
  showAnswers?: boolean;
  startsAt?: string;
  endsAt?: string;
}

export interface CreateExamSessionResponse {
  id: string;
  inviteCode: string;
  publicLink: string;
  status: string;
  timeLimitMins?: number;
  showAnswers: boolean;
}

export type ExamSessionByExamResponse = CreateExamSessionResponse;

export interface GetExamSessionByCodeResponse {
  id: string;
  inviteCode: string;
  status: string;
  timeLimitMins?: number;
  examTitle: string;
  subjectName?: string;
  grade?: string;
  questionCount: number;
}

export interface StartExamSessionResponse {
  submissionId: string;
  startedAt: string;
  timeLimitMins?: number;
  questions: Array<{
    questionId: string;
    text: string;
    options: string[];
    order: number;
  }>;
}

export interface SubmitExamRequest {
  answers: Array<{
    questionId: string;
    selectedOption: string; // "A", "B", "C", "D"
  }>;
  isAutoSubmit?: boolean;
}

export interface SubmitExamResponse {
  score: number;
  totalCorrect: number;
  totalQuestions: number;
  timeTakenSeconds?: number;
  questions: Array<{
    questionId: string;
    text: string;
    options: string[];
    selectedOption: number; // 0-indexed
    correctOption: number; // 0-indexed
    explanation?: string;
    isCorrect: boolean;
  }> | null;
}
