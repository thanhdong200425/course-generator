import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ParsedQuestionDraft,
  QuestionSourceInfo,
  QuestionSourceRef,
  RetrievedChunk,
  GeneratedQuestion,
} from '../types/question.types';

export const MAX_SOURCE_REFS = 2;
/** Quotes longer than this are dropped. They are never truncated. */
export const MAX_SOURCE_QUOTE_LENGTH = 200;

const CHUNK_LABEL = /^\s*\[?\s*c\s*(\d+)\s*\]?\s*$/i;
const CHUNK_ID_SUFFIX = /_chunk_(\d+)$/;

const EMPHASIS = new Set(['*', '_', '`']);

export function normalizeSourceWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function isWhitespaceChar(char: string): boolean {
  return char !== '' && /\s/.test(char);
}

interface OriginalSpan {
  start: number;
  end: number;
}

/**
 * Comparison form of a quote or chunk.
 * NFC, then drop markdown emphasis markers, then collapse whitespace.
 * Each comparison character remembers the original slice it came from so a
 * match can be re-cut from the chunk itself.
 */
function comparisonForm(original: string): {
  text: string;
  spans: OriginalSpan[];
} {
  const units: Array<{ char: string; start: number; end: number }> = [];
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  for (const part of segmenter.segment(original)) {
    const normalized = part.segment.normalize('NFC');
    for (const char of normalized) {
      units.push({
        char,
        start: part.index,
        end: part.index + part.segment.length,
      });
    }
  }

  const spans: OriginalSpan[] = [];
  let text = '';
  let index = 0;
  const skipEmphasis = () => {
    while (index < units.length && EMPHASIS.has(units[index].char)) index += 1;
  };

  skipEmphasis();
  while (index < units.length && isWhitespaceChar(units[index].char)) {
    index += 1;
  }
  skipEmphasis();

  while (index < units.length) {
    skipEmphasis();
    if (index >= units.length) break;
    const unit = units[index];
    if (isWhitespaceChar(unit.char)) {
      const start = unit.start;
      let end = unit.end;
      index += 1;
      while (index < units.length) {
        if (EMPHASIS.has(units[index].char)) {
          index += 1;
          continue;
        }
        if (!isWhitespaceChar(units[index].char)) break;
        end = units[index].end;
        index += 1;
      }
      if (index >= units.length) break;
      text += ' ';
      spans.push({ start, end });
      continue;
    }
    text += unit.char;
    spans.push({ start: unit.start, end: unit.end });
    index += 1;
  }

  return { text, spans };
}

/**
 * Return the chunk substring the quote refers to, or null when the quote is
 * not a contiguous match. The model quote may use NFC and may omit markdown
 * emphasis; the returned text is sliced from the chunk so a whitespace-only
 * search still finds it.
 */
export function extractMatchingChunkQuote(
  content: string,
  quote: string,
): string | null {
  const quoteForm = comparisonForm(quote);
  if (!quoteForm.text || quoteForm.text.length > MAX_SOURCE_QUOTE_LENGTH) {
    return null;
  }
  const contentForm = comparisonForm(content);
  const at = contentForm.text.indexOf(quoteForm.text);
  if (at < 0) return null;
  const start = contentForm.spans[at];
  const end = contentForm.spans[at + quoteForm.text.length - 1];
  if (!start || !end) return null;
  return content.slice(start.start, end.end);
}

/** 1-based chunk label. Accepts `C1`, `[C1]`, `c1`, and surrounding whitespace. */
export function parseChunkLabel(label: string): number | null {
  if (typeof label !== 'string') return null;
  const match = CHUNK_LABEL.exec(label);
  if (!match) return null;
  const index = Number(match[1]);
  if (!Number.isInteger(index) || index < 1) return null;
  return index;
}

export function chunkIndexFromChunkId(chunkId: string): number | undefined {
  const match = CHUNK_ID_SUFFIX.exec(chunkId);
  if (!match) return undefined;
  const index = Number(match[1]);
  return Number.isInteger(index) ? index : undefined;
}

function resolveChunkIndex(chunk: RetrievedChunk): number | undefined {
  if (
    typeof chunk.chunkIndex === 'number' &&
    Number.isFinite(chunk.chunkIndex)
  ) {
    return chunk.chunkIndex;
  }
  if (!chunk.chunkId) return undefined;
  return chunkIndexFromChunkId(chunk.chunkId);
}

/**
 * Map cited labels onto the chunks that were actually sent.
 * Unknown labels, chunks with no chunkId or pdfUploadId, and chunks whose
 * index cannot be read are dropped. Duplicates collapse. At most two remain,
 * in the order they were cited. Nothing is invented.
 */
export function selectCitedChunks(
  labels: string[],
  chunks: RetrievedChunk[],
): Array<Omit<QuestionSourceRef, 'fileName' | 'quote'>> {
  const selected: Array<Omit<QuestionSourceRef, 'fileName' | 'quote'>> = [];
  const seen = new Set<string>();

  for (const label of labels) {
    const position = parseChunkLabel(label);
    if (position == null) continue;
    const chunk = chunks[position - 1];
    if (!chunk?.chunkId || !chunk.pdfUploadId) continue;
    const chunkIndex = resolveChunkIndex(chunk);
    if (chunkIndex == null) continue;
    if (seen.has(chunk.chunkId)) continue;
    seen.add(chunk.chunkId);
    selected.push({
      chunkId: chunk.chunkId,
      pdfUploadId: chunk.pdfUploadId,
      chunkIndex,
      pageStart: chunk.pageStart ?? null,
      pageEnd: chunk.pageEnd ?? null,
      content: chunk.content,
    });
    if (selected.length >= MAX_SOURCE_REFS) break;
  }

  return selected;
}

/**
 * Attach the quote to the first cited ref that contains it as a contiguous
 * span. Matching is case-sensitive after NFC, emphasis-marker removal, and
 * whitespace collapsing. The stored quote is the matching slice of the chunk,
 * not the model's text. Empty quotes, quotes over 200 comparison characters,
 * and quotes that skip or rewrite text are dropped.
 */
export function applyValidatedQuote(
  refs: QuestionSourceRef[],
  quote: string,
): QuestionSourceRef[] {
  let matchIndex = -1;
  let matchedSlice = '';
  for (const [index, ref] of refs.entries()) {
    const slice = extractMatchingChunkQuote(ref.content, quote);
    if (slice) {
      matchIndex = index;
      matchedSlice = slice;
      break;
    }
  }
  if (matchIndex === -1) return refs;

  return refs.map((ref, index) =>
    index === matchIndex ? { ...ref, quote: matchedSlice } : ref,
  );
}

export function buildSourceInfo(params: {
  question: string;
  options: readonly string[];
  labels: string[];
  quote: string;
  chunks: RetrievedChunk[];
  fileNames: ReadonlyMap<string, string>;
}): QuestionSourceInfo {
  const cited = selectCitedChunks(params.labels, params.chunks);
  const refs = applyValidatedQuote(
    cited.map((ref) => ({
      ...ref,
      fileName: params.fileNames.get(ref.pdfUploadId) ?? '',
    })),
    params.quote,
  );

  return {
    refs,
    original: {
      question: params.question,
      options: [...params.options],
    },
  };
}

@Injectable()
export class QuestionSourceService {
  constructor(private readonly prisma: PrismaService) {}

  async attachSourceInfo(
    drafts: ParsedQuestionDraft[],
    chunks: RetrievedChunk[],
  ): Promise<GeneratedQuestion[]> {
    const uploadIds = [
      ...new Set(
        drafts.flatMap((draft) =>
          selectCitedChunks(draft.sourceChunkLabels, chunks).map(
            (ref) => ref.pdfUploadId,
          ),
        ),
      ),
    ].sort();
    const fileNames = await this.loadFileNames(uploadIds);

    return drafts.map((draft) => ({
      question: draft.question,
      options: draft.options,
      answer: draft.answer,
      correctOptions: draft.correctOptions,
      difficulty: draft.difficulty,
      sourceInfo: buildSourceInfo({
        question: draft.question,
        options: draft.options,
        labels: draft.sourceChunkLabels,
        quote: draft.sourceQuote,
        chunks,
        fileNames,
      }),
    }));
  }

  private async loadFileNames(
    uploadIds: string[],
  ): Promise<Map<string, string>> {
    if (uploadIds.length === 0) return new Map();
    const rows = await this.prisma.pdfUpload.findMany({
      where: { id: { in: uploadIds } },
      select: { id: true, fileName: true },
    });
    return new Map(rows.map((row) => [row.id, row.fileName]));
  }
}
