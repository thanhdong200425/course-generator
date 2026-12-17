/**
 * One physical PDF page after extraction.
 * `page` is 1-based. It is null when the extractor did not report pages
 * (the whole document is then one segment).
 */
export interface ExtractedPage {
  page: number | null;
  text: string;
}

export interface ChunkWithPages {
  content: string;
  chunkIndex: number;
  pageStart: number | null;
  pageEnd: number | null;
}

/** Same window as the previous PdfPipelineService chunking. */
const CHUNK_SIZE = 1000;
const OVERLAP = 200;

interface PageRange {
  page: number | null;
  start: number;
  end: number;
}

function cleanPageText(raw: string): string {
  return raw.replace(/\n{3,}/g, '\n\n').trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Pages from `/extract-pdf`. When `pages` is missing, the whole `text`
 * is one segment with a null page number.
 */
export function pagesFromExtractResult(result: {
  text?: string;
  pages?: unknown;
}): ExtractedPage[] {
  if (!Array.isArray(result.pages)) {
    return [{ page: null, text: result.text ?? '' }];
  }

  return result.pages.map((item) => {
    if (!isRecord(item)) {
      return { page: null, text: '' };
    }
    const page =
      typeof item.page === 'number' && Number.isFinite(item.page)
        ? item.page
        : null;
    const text = typeof item.text === 'string' ? item.text : '';
    return { page, text };
  });
}

/**
 * Clean each page, drop empties, join with a blank line, then slice with the
 * 1000/200 window. pageStart/pageEnd are the first and last page ranges that
 * overlap the untrimmed window [start, start + 1000).
 * chunkIndex counts only chunks that survive trim.
 */
export function chunkPages(pages: ExtractedPage[]): ChunkWithPages[] {
  const ranges: PageRange[] = [];
  let joined = '';

  for (const page of pages) {
    const text = cleanPageText(page.text ?? '');
    if (text.length === 0) continue;
    if (joined.length > 0) joined += '\n\n';
    const start = joined.length;
    joined += text;
    ranges.push({ page: page.page, start, end: joined.length });
  }

  const step = CHUNK_SIZE - OVERLAP;
  const chunks: ChunkWithPages[] = [];

  for (let start = 0; start < joined.length; start += step) {
    const windowEnd = start + CHUNK_SIZE;
    const content = joined.slice(start, windowEnd).trim();
    if (content.length === 0) continue;

    const overlapping = ranges.filter(
      (range) => range.start < windowEnd && range.end > start,
    );
    chunks.push({
      content,
      chunkIndex: chunks.length,
      pageStart: overlapping[0]?.page ?? null,
      pageEnd: overlapping[overlapping.length - 1]?.page ?? null,
    });
  }

  return chunks;
}
