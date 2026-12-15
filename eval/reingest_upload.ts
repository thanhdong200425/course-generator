/**
 * Process one existing PDF upload again with the current extraction pipeline,
 * keeping the same pdfUploadId (so chunk IDs keep the form <id>_chunk_<n>).
 *
 * Run from the repo root:
 *   yarn eval:reingest <pdfUploadId> '<pagesJson>' [--dry-run]
 *   example: yarn eval:reingest 12e5b1c6-... '[5,6,7]'
 *
 * Steps:
 *   1. Back up the upload's Qdrant points (with vectors) and MongoDB chunk docs
 *      to eval/.cache/backup/<id>-<timestamp>.json.
 *   2. Delete those points and docs. Needed: embedAndUpsert and saveChunksToMongo
 *      skip an upload that already has chunks.
 *   3. Run PdfPipelineService.processSelectedPages, the same code an upload from
 *      the website runs (extract -> chunk -> Mongo -> Gemini embedding -> Qdrant).
 *
 * --dry-run only does step 1 and prints what it would do.
 * Needs the Python service at FASTAPI_BASE_URL (yarn dev:py).
 * Costs: one Gemini embedding call per new chunk.
 */
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ConfigService } from '@nestjs/config';
import { PrismaService } from '../backend/src/prisma/prisma.service';
import { MongodbService } from '../backend/src/mongodb/mongodb.service';
import { QdrantService } from '../backend/src/qdrant/qdrant.service';
import { PdfPipelineService } from '../backend/src/upload/pdf/pdf-pipiline.service';

const ROOT = join(__dirname, '..');
const backendRequire = createRequire(join(ROOT, 'backend', 'package.json'));
backendRequire('dotenv').config({ path: join(ROOT, 'backend', '.env'), quiet: true });
const { QdrantClient } = backendRequire('@qdrant/js-client-rest');
const { MongoClient } = backendRequire('mongodb');

// Vietnamese letters with a hook or a dot below (ạ, ố, ề, ờ, ...). PaddleOCR gave 0 of them.
const VIET_EXTENDED = /[Ạ-ỹ]/g;

function envConfig(): ConfigService {
  const get = (key: string) => process.env[key];
  const getOrThrow = (key: string) => {
    const value = process.env[key];
    if (value === undefined || value === '') throw new Error(`Missing ${key} in backend/.env`);
    return value;
  };
  return { get, getOrThrow } as unknown as ConfigService;
}

type Point = { id: string | number; vector?: unknown; payload?: Record<string, unknown> | null };

async function qdrantPoints(client: any, collection: string, uploadId: string): Promise<Point[]> {
  const points: Point[] = [];
  let offset: string | number | undefined = undefined;
  do {
    const page = await client.scroll(collection, {
      filter: { must: [{ key: 'pdfUploadId', match: { value: uploadId } }] },
      limit: 256,
      offset,
      with_payload: true,
      with_vector: true,
    });
    points.push(...page.points);
    offset = page.next_page_offset ?? undefined;
  } while (offset !== undefined && offset !== null);
  return points;
}

async function main(): Promise<void> {
  const [uploadId, pagesJson, flag] = process.argv.slice(2);
  const dryRun = flag === '--dry-run';
  const pages: number[] = JSON.parse(pagesJson ?? 'null');
  if (!uploadId || !Array.isArray(pages) || pages.length === 0) {
    throw new Error("Usage: yarn eval:reingest <pdfUploadId> '<pagesJson>' [--dry-run]");
  }

  const config = envConfig();
  const collection = config.getOrThrow('QDRANT_COLLECTION');
  const qdrantClient = new QdrantClient({
    url: config.getOrThrow('QDRANT_URL'),
    apiKey: config.getOrThrow('QDRANT_API_KEY'),
  });
  const mongoClient = new MongoClient(config.getOrThrow('MONGO_URI'));
  await mongoClient.connect();
  const mongoChunks = mongoClient
    .db(config.getOrThrow('MONGO_INITDB_DATABASE'))
    .collection(config.getOrThrow('MONGO_COLLECTION'));

  const prisma = new PrismaService();
  await prisma.$connect();
  const mongodb = new MongodbService(config);
  await mongodb.onModuleInit();
  // No onModuleInit: the collection exists, so it would only check that.
  const qdrant = new QdrantService(config);
  const pipeline = new PdfPipelineService(prisma, mongodb, qdrant, config);

  try {
    const record = await prisma.pdfUpload.findUniqueOrThrow({ where: { id: uploadId } });
    if (!existsSync(record.filePath)) throw new Error(`PDF file not found: ${record.filePath}`);
    const hash = createHash('sha256').update(readFileSync(record.filePath)).digest('hex');
    console.log(
      `Upload ${uploadId}: ${record.fileName}, status ${record.status}/${record.currentStep}, ` +
        `file hash ${hash === record.fileHash ? 'matches' : 'DOES NOT MATCH'} the DB`,
    );

    // 1. Backup
    const points = await qdrantPoints(qdrantClient, collection, uploadId);
    const docs = await mongoChunks.find({ pdfUploadId: uploadId }).toArray();
    const backupDir = join(ROOT, 'eval', '.cache', 'backup');
    mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = join(backupDir, `${uploadId}-${stamp}.json`);
    writeFileSync(
      backupFile,
      JSON.stringify({ uploadId, collection, record, qdrantPoints: points, mongoDocs: docs }),
    );
    const withVector = points.filter((p) => Array.isArray(p.vector) && (p.vector as number[]).length > 0);
    console.log(
      `Backup: ${points.length} Qdrant points (${withVector.length} with vectors), ` +
        `${docs.length} Mongo docs -> ${backupFile}`,
    );

    if (dryRun) {
      console.log(`Dry run: would delete them and process pages ${JSON.stringify(pages)}.`);
      return;
    }

    // 2. Delete old chunks
    await mongodb.deleteChunksByUploadId(uploadId);
    await qdrant.deleteVectorsByUploadId(uploadId);
    console.log('Deleted old Qdrant points and Mongo docs.');

    // 3. Same pipeline as an upload from the website
    const started = Date.now();
    await pipeline.processSelectedPages(uploadId, pages);
    console.log(`Pipeline finished in ${((Date.now() - started) / 1000).toFixed(1)}s`);

    const newPoints = await qdrantPoints(qdrantClient, collection, uploadId);
    const newDocs = await mongoChunks.countDocuments({ pdfUploadId: uploadId });
    const text = newPoints.map((p) => String(p.payload?.content ?? '')).join('\n');
    const after = await prisma.pdfUpload.findUniqueOrThrow({ where: { id: uploadId } });
    console.log(
      `After: ${newPoints.length} Qdrant points, ${newDocs} Mongo docs, ` +
        `${(text.match(VIET_EXTENDED) ?? []).length} chars in U+1EA0-U+1EF9, ` +
        `upload status ${after.status}/${after.currentStep}`,
    );
  } finally {
    await mongodb.onModuleDestroy();
    await mongoClient.close();
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
