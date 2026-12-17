/**
 * Snapshot of the chunk a generated question was written from.
 * Mirrored from backend `QuestionSourceRef` / `QuestionSourceInfo`.
 * @see backend/src/exam-generation/types/question.types.ts
 */
export interface QuestionSourceRef {
  /** `${pdfUploadId}_chunk_${index}` */
  chunkId: string;
  pdfUploadId: string;
  fileName: string;
  chunkIndex: number;
  /** Physical PDF page, 1-based. Null for chunks saved before page tracking. */
  pageStart: number | null;
  pageEnd: number | null;
  /** Chunk text snapshot. */
  content: string;
  /** Validated, whitespace-normalized substring of `content`. */
  quote?: string;
}

export interface QuestionSourceInfo {
  /** 0..2 refs. Empty means the question has no valid source. */
  refs: QuestionSourceRef[];
  /** Text as generated, compared with the teacher's current text to show "edited". */
  original: { question: string; options: string[] };
}
