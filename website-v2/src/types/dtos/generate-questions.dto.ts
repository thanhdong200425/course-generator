import type { QuestionSourceInfo } from "../models/question-source.model";

/**
 * Matches backend `GenerateQuestionsDto` (snake_case in JSON).
 * @see backend/src/exam-generation/dto/generate-questions.dto.ts
 */
export interface GenerateQuestionsRequestBody {
  subject_code: string;
  chapter_no: number;
  num_questions: number;
  difficulty_dist: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export type GeneratedQuestionDifficulty = "easy" | "medium" | "hard";

/**
 * Matches backend `GeneratedQuestion`.
 * @see backend/src/exam-generation/types/question.types.ts
 */
export interface GeneratedQuestionResponse {
  question: string;
  options: [string, string, string, string];
  /** Direct answer / key explanation (not the choice text). */
  answer: string;
  /** Verbatim correct choice text(s) from `options`. */
  correctOptions: string[];
  difficulty: GeneratedQuestionDifficulty;
  /** Chunk snapshot. Absent on jobs from before source citations. */
  sourceInfo?: QuestionSourceInfo | null;
}
