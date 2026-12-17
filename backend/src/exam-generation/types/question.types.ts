export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface DifficultyDistribution {
  easy: number;
  medium: number;
  hard: number;
}

export type DifficultyCounts = DifficultyDistribution;

export interface RetrievedChunk {
  content: string;
  subject?: string;
  chapter?: number;
  lesson?: number;
  topic?: string;
  /** Stable id from Qdrant payload: `${pdfUploadId}_chunk_${index}`. Missing on old points. */
  chunkId?: string;
  /** Qdrant payload `pdfUploadId`. Missing on very old points. */
  pdfUploadId?: string;
  /** Payload `chunkIndex`, or the suffix of `chunkId` when the payload omits it. */
  chunkIndex?: number;
  /** Physical PDF page, 1-based. Null when the point was ingested before page tracking. */
  pageStart?: number | null;
  pageEnd?: number | null;
  /** Similarity score from Qdrant (Cosine: higher = closer). */
  score?: number;
}

export interface QuestionSourceRef {
  chunkId: string;
  pdfUploadId: string;
  fileName: string;
  chunkIndex: number;
  pageStart: number | null;
  pageEnd: number | null;
  content: string;
  quote?: string;
}

export interface QuestionSourceInfo {
  refs: QuestionSourceRef[];
  original: { question: string; options: string[] };
}

export interface GeneratedQuestion {
  question: string;
  options: [string, string, string, string];
  /** Short direct answer or key explanation (not the option text). */
  answer: string;
  /** Verbatim text of each correct choice; for standard MCQ exactly one string matching an entry in `options`. */
  correctOptions: string[];
  /** Difficulty label given by the LLM. */
  difficulty: DifficultyLevel;
  sourceInfo: QuestionSourceInfo;
}

/** Model output before citations are checked and turned into `sourceInfo`. */
export interface ParsedQuestionDraft {
  question: string;
  options: [string, string, string, string];
  answer: string;
  correctOptions: string[];
  difficulty: DifficultyLevel;
  sourceChunkLabels: string[];
  sourceQuote: string;
}

export interface GenerateQuestionsInput {
  uploadIds: string[];
  numQuestions: number;
  difficultyDist: DifficultyDistribution;
}
