import type { ChunkWithPages } from '../upload/pdf/chunk-pages';

export interface MongoDBChunkPayload {
  chunks: ChunkWithPages[];
  chapterId: string;
  pdfUploadId: string;
}

export interface MongoDBChunkResponse {
  success: boolean;
}
