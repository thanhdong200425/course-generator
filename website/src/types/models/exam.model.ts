export type ExamStatus = 'draft' | 'generating' | 'ready' | 'failed';

export interface Question {
  id: string;
  stem: string;
  choices: string[];
  answer: string;
  explanation: string;
  difficulty_score: number;
  bloom_level: number;
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  subjectId: string;
  grade?: string;
  chapters: string[];
  chapterId: string;
  questionCount: number;
  status: ExamStatus;
  createdAt: string;
  questions?: Question[];
  progress?: number;
  additionalRequirements?: string;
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
