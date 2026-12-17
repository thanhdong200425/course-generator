import type { QuestionSourceInfo } from "./question-source.model";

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
  /** Chunk snapshot. Null on old questions and ones the teacher added by hand. */
  sourceInfo?: QuestionSourceInfo | null;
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

/**
 * A single AI-generated question in the wizard draft (pre-save) shape.
 * Distinct from the persisted `Question` model — this is what the generation
 * wizard produces client-side before the exam is saved to the backend.
 */
export interface GeneratedExamQuestion {
  id: string;
  stem: string;
  choices: string[];
  answer: string;
  explanation?: string;
  difficulty_score: number;
  bloom_level: number;
}

/**
 * Client-side draft exam produced by the generation wizard (Loading → Results)
 * before it is persisted. Carries the raw generation metadata (subject label,
 * chapters, grade) and the draft questions. The persisted `Exam` above uses a
 * different, backend-aligned shape (`examItems[].question`).
 */
export interface GeneratedExam {
  id: string;
  title: string;
  subject: string;
  subjectId: string;
  chapters: string[];
  chapterId: string;
  grade?: string;
  questionCount: number;
  status: ExamStatus;
  createdAt: string;
  progress?: number;
  questions?: GeneratedExamQuestion[];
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
