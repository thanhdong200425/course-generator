/**
 * Export every chunk in the Qdrant collection to eval/corpus_chunks.json.
 *
 * Run from the repo root:  yarn eval:export
 * Reads QDRANT_URL / QDRANT_API_KEY / QDRANT_COLLECTION from backend/.env.
 * No embedding calls: this only reads Qdrant, so it costs nothing.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');
const backendRequire = createRequire(join(ROOT, 'backend', 'package.json'));
backendRequire('dotenv').config({ path: join(ROOT, 'backend', '.env'), quiet: true });
const { QdrantClient } = backendRequire('@qdrant/js-client-rest');

type CorpusChunk = {
  chunkId: string | null;
  pointId: string;
  pdfUploadId: string | null;
  subject: string | null;
  chapter: number | null;
  content: string;
};

const chunkIndex = (c: CorpusChunk): number =>
  Number(c.chunkId?.split('_chunk_')[1] ?? Number.MAX_SAFE_INTEGER);

async function main(): Promise<void> {
  const client = new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
  });
  const collection = process.env.QDRANT_COLLECTION ?? 'textbook_chunks';

  const chunks: CorpusChunk[] = [];
  let offset: string | number | undefined = undefined;
  do {
    const page = await client.scroll(collection, {
      limit: 256,
      offset,
      with_payload: true,
      with_vector: false,
    });
    for (const point of page.points) {
      const p = (point.payload ?? {}) as Record<string, unknown>;
      chunks.push({
        chunkId: typeof p.chunkId === 'string' ? p.chunkId : null,
        pointId: String(point.id),
        pdfUploadId: typeof p.pdfUploadId === 'string' ? p.pdfUploadId : null,
        subject: typeof p.subject === 'string' ? p.subject : null,
        chapter: typeof p.chapter === 'number' ? p.chapter : null,
        content: typeof p.content === 'string' ? p.content : '',
      });
    }
    offset = page.next_page_offset ?? undefined;
  } while (offset !== undefined && offset !== null);

  // Stable order: by upload, then by chunk index, so diffs between exports are readable.
  chunks.sort(
    (a, b) =>
      (a.pdfUploadId ?? '').localeCompare(b.pdfUploadId ?? '') ||
      chunkIndex(a) - chunkIndex(b),
  );

  const out = join(ROOT, 'eval', 'corpus_chunks.json');
  writeFileSync(out, JSON.stringify(chunks, null, 2) + '\n');

  const perUpload = new Map<string, number>();
  for (const c of chunks) {
    const key = c.pdfUploadId ?? '(none)';
    perUpload.set(key, (perUpload.get(key) ?? 0) + 1);
  }
  console.log(`Wrote ${chunks.length} chunks to ${out}`);
  for (const [id, n] of perUpload) console.log(`  ${id}: ${n} chunks`);
  const missing = chunks.filter((c) => !c.chunkId).length;
  if (missing > 0) {
    console.log(`  WARNING: ${missing} chunks have no chunkId (uploaded before chunkId existed)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
