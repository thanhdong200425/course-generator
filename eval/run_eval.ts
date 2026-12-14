/**
 * Retrieval eval: run every query in eval/gold_queries.json through the
 * retrieval code the app uses and report Recall@3/5/10.
 *
 * Run from the repo root:  yarn eval
 *
 * - "dense" calls ChapterRetrievalService.retrieveChunksByUploadIds, the same
 *   method question and slide generation use (same Gemini embedding model, same
 *   Qdrant filter). The app itself still does not rerank.
 * - "dense+qwen" and "dense+bge" each reorder those same 20 chunks
 *   (eval/rerank_qwen.py). A chunk outside the 20 cannot move in.
 * - Query embeddings are cached in eval/.cache/ (key = model + query), so a rerun
 *   with the same queries and model makes no Gemini calls.
 * - Each run also writes eval/results/<timestamp>.json for later comparison.
 */
import { createRequire } from 'node:module';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ConfigService } from '@nestjs/config';
import { ChapterRetrievalService } from '../backend/src/exam-generation/services/chapter-retrieval.service';
import type { RetrievedChunk } from '../backend/src/exam-generation/types/question.types';

const ROOT = join(__dirname, '..');
const EVAL_DIR = join(ROOT, 'eval');
const backendRequire = createRequire(join(ROOT, 'backend', 'package.json'));
// Same @nestjs/common instance the service uses (eval/ has no node_modules).
const { Logger } = backendRequire('@nestjs/common');
backendRequire('dotenv').config({ path: join(ROOT, 'backend', '.env'), quiet: true });

const KS = [3, 5, 10] as const;
// Fetch more than 10 only to show where a missed chunk ended up. Recall@10
// uses the first 10, the same list the app gets with topK = 10.
// dense+rerank reorders this same list; it does not fetch a wider candidate set.
const FETCH_K = 20;
const RERANKERS = [
  { name: 'dense+qwen', model: 'Qwen/Qwen3-Reranker-0.6B' },
  { name: 'dense+bge', model: 'BAAI/bge-reranker-v2-m3' },
] as const;
const RERANK_READY_TIMEOUT_MS = 30 * 60 * 1000;

type GoldQuery = {
  id: string;
  source?: string;
  query: string;
  pdfUploadIds: string[];
  relevantChunkIds: string[];
};

type Retriever = {
  name: string;
  retrieve: (q: GoldQuery, topK: number) => Promise<RetrievedChunk[]>;
};

type QueryResult = {
  id: string;
  source: string;
  query: string;
  recall: Record<number, number>;
  ranks: Record<string, number | null>; // relevant chunkId -> 1-based rank, null if not in top FETCH_K
  top: { chunkId?: string; score?: number }[];
};

// ─── Embedding cache ────────────────────────────────────────────────────────

const embeddingModel =
  process.env.GEMINI_EMBEDDING_MODEL?.trim() || 'text-embedding-004';
const cacheFile = join(EVAL_DIR, '.cache', 'query_embeddings.json');
const cache: Record<string, number[]> = existsSync(cacheFile)
  ? JSON.parse(readFileSync(cacheFile, 'utf-8'))
  : {};
let apiCalls = 0;

function withEmbeddingCache(service: ChapterRetrievalService): void {
  // `embeddings` is private in the service; wrap embedQuery only, the search
  // code stays exactly as in the app.
  const holder = service as unknown as {
    embeddings: { embedQuery: (text: string) => Promise<number[]> };
  };
  const inner = holder.embeddings;
  holder.embeddings = {
    embedQuery: async (text: string) => {
      const key = `${embeddingModel}::${text}`;
      if (!cache[key]) {
        cache[key] = await inner.embedQuery(text);
        apiCalls++;
      }
      return cache[key];
    },
  };
}

function saveCache(): void {
  mkdirSync(join(EVAL_DIR, '.cache'), { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(cache));
}

// ─── Retrievers ─────────────────────────────────────────────────────────────

function envConfig(): ConfigService {
  const get = (key: string) => process.env[key];
  const getOrThrow = (key: string) => {
    const value = process.env[key];
    if (value === undefined || value === '') {
      throw new Error(`Missing ${key} in backend/.env`);
    }
    return value;
  };
  return { get, getOrThrow } as unknown as ConfigService;
}

type Reranker = {
  rerank: (query: string, documents: string[]) => Promise<number[]>;
  close: () => void;
};

function startReranker(model: string): Promise<Reranker> {
  const proc: ChildProcessWithoutNullStreams = spawn(
    'uv',
    [
      'run',
      '--no-project',
      '--with',
      'sentence-transformers',
      'python',
      join(EVAL_DIR, 'rerank_qwen.py'),
      model,
    ],
    {
      cwd: ROOT,
      stdio: ['pipe', 'pipe', 'inherit'],
      env: {
        ...process.env,
        PYTORCH_ENABLE_MPS_FALLBACK: '1',
        TOKENIZERS_PARALLELISM: 'false',
        HF_HUB_DISABLE_TELEMETRY: '1',
      },
    },
  );

  let buffer = '';
  let nextId = 0;
  const pending = new Map<
    number,
    { resolve: (scores: number[]) => void; reject: (error: Error) => void }
  >();
  let settled = false;
  let resolveReady: () => void;
  let rejectReady: (error: Error) => void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  const fail = (error: Error) => {
    if (!settled) {
      settled = true;
      rejectReady(error);
    }
    for (const waiter of pending.values()) waiter.reject(error);
    pending.clear();
  };

  const timer = setTimeout(() => {
    fail(new Error(`${model} was not ready within ${RERANK_READY_TIMEOUT_MS}ms`));
    proc.kill();
  }, RERANK_READY_TIMEOUT_MS);

  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk: string) => {
    buffer += chunk;
    let newline = buffer.indexOf('\n');
    while (newline >= 0) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf('\n');
      if (!line.startsWith('{')) continue;
      let message: { ready?: boolean; id?: number; scores?: number[]; error?: string };
      try {
        message = JSON.parse(line);
      } catch (error) {
        fail(error instanceof Error ? error : new Error(String(error)));
        continue;
      }
      if (message.ready) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolveReady();
        }
        continue;
      }
      if (typeof message.id !== 'number') continue;
      const waiter = pending.get(message.id);
      pending.delete(message.id);
      if (!waiter) continue;
      if (message.error) waiter.reject(new Error(message.error));
      else waiter.resolve(message.scores ?? []);
    }
  });
  proc.on('error', (error) => fail(error));
  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      fail(new Error(`${model} exited with code ${code}`));
    }
  });

  return ready.then(() => ({
    rerank(query, documents) {
      if (documents.length === 0) return Promise.resolve([]);
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        proc.stdin.write(JSON.stringify({ id, query, documents }) + '\n');
      });
    },
    close() {
      clearTimeout(timer);
      proc.stdin.end();
    },
  }));
}

function reranked(dense: Retriever['retrieve'], reranker: Reranker): Retriever['retrieve'] {
  return async (q, topK) => {
    const chunks = await dense(q, topK);
    const scores = await reranker.rerank(
      q.query,
      chunks.map((chunk) => chunk.content),
    );
    return chunks
      .map((chunk, index) => ({ ...chunk, score: scores[index] }))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  };
}

function buildRetrievers(rerankers: Reranker[]): Retriever[] {
  const service = new ChapterRetrievalService(envConfig());
  withEmbeddingCache(service);
  const dense = (q: GoldQuery, topK: number) =>
    service.retrieveChunksByUploadIds({
      uploadIds: q.pdfUploadIds,
      topK,
      query: q.query,
    });
  return [
    { name: 'dense', retrieve: dense },
    ...RERANKERS.map((spec, index) => ({
      name: spec.name,
      retrieve: reranked(dense, rerankers[index]),
    })),
  ];
}

// ─── Metrics ────────────────────────────────────────────────────────────────

function evaluate(q: GoldQuery, chunks: RetrievedChunk[]): QueryResult {
  const ids = chunks.map((c) => c.chunkId);
  const ranks: Record<string, number | null> = {};
  for (const rel of q.relevantChunkIds) {
    const index = ids.indexOf(rel);
    ranks[rel] = index === -1 ? null : index + 1;
  }
  const recall: Record<number, number> = {};
  for (const k of KS) {
    const found = q.relevantChunkIds.filter((rel) => {
      const rank = ranks[rel];
      return rank !== null && rank <= k;
    }).length;
    recall[k] = found / q.relevantChunkIds.length;
  }
  return {
    id: q.id,
    source: q.source ?? 'all',
    query: q.query,
    recall,
    ranks,
    top: chunks.slice(0, 10).map((c) => ({ chunkId: c.chunkId, score: c.score })),
  };
}

const mean = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
const pct = (value: number) => `${(value * 100).toFixed(1)}%`.padStart(7);
const shortId = (chunkId: string) =>
  `${chunkId.slice(0, 4)}…#${chunkId.split('_chunk_')[1]}`;

function printTable(results: Record<string, QueryResult[]>): void {
  const names = Object.keys(results);
  const sources = ['all', ...new Set(results[names[0]].map((r) => r.source))];
  console.log('\nRecall (mean over queries)');
  console.log(
    'retriever'.padEnd(12) +
      'subset'.padEnd(12) +
      'n'.padStart(3) +
      KS.map((k) => `@${k}`.padStart(8)).join(''),
  );
  for (const name of names) {
    for (const source of sources) {
      const rows = results[name].filter(
        (r) => source === 'all' || r.source === source,
      );
      console.log(
        name.padEnd(12) +
          source.padEnd(12) +
          String(rows.length).padStart(3) +
          KS.map((k) => ' ' + pct(mean(rows.map((r) => r.recall[k])))).join(''),
      );
    }
  }
}

function printMisses(name: string, rows: QueryResult[]): void {
  for (const k of [5, 10]) {
    const missed = rows.filter((r) => r.recall[k] < 1);
    console.log(`\n[${name}] queries missing relevant chunks in top-${k}: ${missed.length}/${rows.length}`);
    for (const r of missed) {
      const ranks = Object.entries(r.ranks)
        .map(([id, rank]) => `${shortId(id)}=${rank ?? `>${FETCH_K}`}`)
        .join(', ');
      console.log(`  ${r.id.padEnd(4)} R@${k}=${pct(r.recall[k]).trim().padEnd(6)} "${r.query}"`);
      console.log(`       relevant ranks: ${ranks}`);
      if (k === 10) {
        const top = r.top
          .slice(0, 5)
          .map((t) => `${t.chunkId ? shortId(t.chunkId) : '?'}(${t.score?.toFixed(3)})`)
          .join(' ');
        console.log(`       top-5 got:      ${top}`);
      }
    }
  }
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  Logger.overrideLogger(['error', 'warn']); // hide the per-search log of the service
  const gold: GoldQuery[] = JSON.parse(
    readFileSync(join(EVAL_DIR, 'gold_queries.json'), 'utf-8'),
  );
  const rerankers = [];
  for (const spec of RERANKERS) rerankers.push(await startReranker(spec.model));
  const retrievers = buildRetrievers(rerankers);
  const results: Record<string, QueryResult[]> = {};

  try {
    for (const retriever of retrievers) {
      results[retriever.name] = [];
      for (const q of gold) {
        const chunks = await retriever.retrieve(q, FETCH_K);
        results[retriever.name].push(evaluate(q, chunks));
      }
    }
  } finally {
    for (const reranker of rerankers) reranker.close();
    saveCache();
  }

  console.log(
    `${gold.length} queries, embedding model ${embeddingModel}, ` +
      `rerankers ${RERANKERS.map((spec) => spec.model).join(', ')}, ` +
      `Gemini embedding calls this run: ${apiCalls} (others from cache)`,
  );
  printTable(results);
  for (const name of Object.keys(results)) printMisses(name, results[name]);

  const resultsDir = join(EVAL_DIR, 'results');
  mkdirSync(resultsDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const out = join(resultsDir, `${stamp}.json`);
  writeFileSync(
    out,
    JSON.stringify(
      {
        embeddingModel,
        rerankers: Object.fromEntries(RERANKERS.map((spec) => [spec.name, spec.model])),
        fetchK: FETCH_K,
        results,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`\nSaved ${out}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
