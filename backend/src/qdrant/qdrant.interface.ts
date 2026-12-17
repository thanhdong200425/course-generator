import type { ChunkWithPages } from '../upload/pdf/chunk-pages';

export interface QdrantPoint {
  id: string;
  vector: number[];
  payload: Record<string, unknown>;
}

export interface QdrantUpsertPayload {
  chunks: ChunkWithPages[];
  subjectName: string;
  chapterIndex: number;
  pdfUploadId: string;
}
