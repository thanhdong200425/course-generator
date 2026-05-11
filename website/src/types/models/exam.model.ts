export type ExamStatus = "draft" | "generating" | "ready" | "failed";

export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";
export type QuestionStatus = "DRAFT" | "APPROVED" | "REJECTED";

export interface Question {
  id: string;
  chapterId?: string | null;
  chunkId?: string | null;
  name: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  difficulty: DifficultyLevel;
  explanation?: string;
  source?: string | null;
  status: QuestionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ExamItem {
  id: string;
  examId: string;
  questionId: string;
  orderIndex: number;
  createdAt: string;
  question: Question;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string | null;
  chapterId: string | null;
  totalQuestions: number;
  difficultyEasy: number;
  difficultyMedium: number;
  difficultyHard: number;
  createdAt: string;
  updatedAt: string;
  examItems?: ExamItem[];
}

export interface ExamListItem {
  id: string;
  title: string;
  subjectId: string | null;
  subjectName: string | null;
  chapterId: string | null;
  totalQuestions: number;
  difficultyEasy: number;
  difficultyMedium: number;
  difficultyHard: number;
  createdAt: string;
  updatedAt: string;
}
