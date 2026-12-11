import type { AnswerKey } from "../TakeExam/takeExam.types";

export type QuestionResultStatus = "correct" | "incorrect" | "unanswered";

export interface QuestionResult {
  id: string;
  number: number;
  stem: string;
  status: QuestionResultStatus;
  selectedAnswer?: AnswerKey;
  correctAnswer?: AnswerKey;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  explanation?: string;
}

export interface ExamResultData {
  code: string;
  title: string;
  subject: string;
  grade: string;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
  scorePercent: number;
  timeTaken: string;
  questions: QuestionResult[];
}
