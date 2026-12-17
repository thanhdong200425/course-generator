import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { QdrantClient } from '@qdrant/js-client-rest';
import { chunkIndexFromChunkId } from './question-source.service';
import { RetrievedChunk } from '../types/question.types';
import { ConfigService } from '@nestjs/config';
import { Embeddings } from '@langchain/core/embeddings';

function finiteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

/**
 * Copy retrieval payload fields onto a chunk.
 * `chunkIndex` comes from the payload, or from the `chunkId` suffix when the
 * payload does not have it. Missing page numbers stay null.
 */
export function mapUploadChunkPayload(
  payload: Record<string, unknown>,
  score?: number,
): RetrievedChunk | null {
  const content = payload.content;
  if (typeof content !== 'string' || !content.trim()) return null;

  const chunkId =
    typeof payload.chunkId === 'string' ? payload.chunkId : undefined;

  return {
    content,
    subject: typeof payload.subject === 'string' ? payload.subject : undefined,
    chapter: typeof payload.chapter === 'number' ? payload.chapter : undefined,
    chunkId,
    pdfUploadId:
      typeof payload.pdfUploadId === 'string' ? payload.pdfUploadId : undefined,
    chunkIndex:
      finiteNumber(payload.chunkIndex) ??
      (chunkId ? chunkIndexFromChunkId(chunkId) : undefined),
    pageStart: finiteNumber(payload.pageStart) ?? null,
    pageEnd: finiteNumber(payload.pageEnd) ?? null,
    score,
  };
}

@Injectable()
export class ChapterRetrievalService {
  private readonly logger = new Logger(ChapterRetrievalService.name);
  private readonly qdrantClient: QdrantClient;
  private readonly collectionName: string;
  private readonly embeddings: Embeddings;

  constructor(private configService: ConfigService) {
    const qdrantUrl = configService.getOrThrow<string>('QDRANT_URL');
    const qdrantApiKey = configService.getOrThrow<string>('QDRANT_API_KEY');

    this.collectionName = configService.getOrThrow('QDRANT_COLLECTION');
    this.qdrantClient = new QdrantClient({
      url: qdrantUrl,
      apiKey: qdrantApiKey,
    });

    this.embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: configService.getOrThrow<string>('GEMINI_API_KEY'),
      modelName:
        configService.get<string>('GEMINI_EMBEDDING_MODEL')?.trim() ??
        'text-embedding-004',
    });
  }

  async retrieveTopChunks(params: {
    subjectCode: string;
    chapterNo: number;
    topK?: number;
  }): Promise<RetrievedChunk[]> {
    const topK = params.topK ?? 5;
    const query = this.buildChapterQuery(params.subjectCode, params.chapterNo);

    let embedding: number[];
    try {
      embedding = await this.embeddings.embedQuery(query ?? 'general');
    } catch (e) {
      console.error('Embedding error:', e);
      throw new ServiceUnavailableException(
        'Failed to create embedding for chapter query.',
      );
    }

    try {
      const { points } = await this.qdrantClient.query(this.collectionName, {
        query: embedding,
        limit: topK,
        with_payload: true,
        filter: {
          must: [
            {
              key: 'subject',
              match: { value: params.subjectCode },
            },
            {
              key: 'chapter',
              match: { value: params.chapterNo },
            },
          ],
        },
      });

      const chunks: RetrievedChunk[] = [];
      for (const point of points) {
        const payload = point.payload as Record<string, unknown> | null;
        if (!payload) {
          continue;
        }

        const content = payload.content;
        if (typeof content !== 'string' || !content.trim()) {
          continue;
        }

        chunks.push({
          content,
          subject:
            typeof payload.subject === 'string' ? payload.subject : undefined,
          chapter:
            typeof payload.chapter === 'number' ? payload.chapter : undefined,
          lesson:
            typeof payload.lesson === 'number' ? payload.lesson : undefined,
          topic: typeof payload.topic === 'string' ? payload.topic : undefined,
        });
      }

      return chunks;
    } catch {
      throw new ServiceUnavailableException(
        'Failed to search chapter content from Qdrant.',
      );
    }
  }

  async retrieveChunksByUploadIds(params: {
    uploadIds: string[];
    topK?: number;
    query?: string;
  }): Promise<RetrievedChunk[]> {
    const topK = params.topK ?? 10;

    const query = params.query;

    let embedding: number[];
    try {
      embedding = await this.embeddings.embedQuery(query ?? 'bài tập');
    } catch (e) {
      console.error('Embedding error:', e);
      throw new ServiceUnavailableException(
        'Failed to create embedding for upload query.',
      );
    }

    try {
      const { points } = await this.qdrantClient.query(this.collectionName, {
        query: embedding,
        limit: topK,
        with_payload: true,
        filter: {
          should: params.uploadIds.map((id) => ({
            key: 'pdfUploadId',
            match: { value: id },
          })),
        },
      });

      const chunks: RetrievedChunk[] = [];
      for (const point of points) {
        const payload = point.payload as Record<string, unknown> | null;
        if (!payload) continue;
        const chunk = mapUploadChunkPayload(payload, point.score);
        if (!chunk) continue;
        chunks.push(chunk);
      }

      this.logRetrievedChunks(query ?? 'bài tập', chunks);
      return chunks;
    } catch (error) {
      console.error('Retrieval error:', error);
      throw new ServiceUnavailableException(
        'Failed to search upload content from Qdrant.',
      );
    }
  }

  private logRetrievedChunks(query: string, chunks: RetrievedChunk[]): void {
    const PREVIEW_LENGTH = 150;
    const rows = chunks.map((chunk) => ({
      chunkId: chunk.chunkId ?? '(no chunkId)',
      score: chunk.score,
      content:
        chunk.content.length > PREVIEW_LENGTH
          ? `${chunk.content.slice(0, PREVIEW_LENGTH)}…`
          : chunk.content,
    }));
    this.logger.log(
      `Retrieved ${chunks.length} chunks for query "${query}":\n${JSON.stringify(rows, null, 2)}`,
    );
  }

  private buildChapterQuery(subjectCode: string, chapterNo: number): string {
    return `Subject ${subjectCode}, chapter ${chapterNo}`;
  }
}
