/**
 * RAG vs long-context: generate questions for the same gold queries two ways
 * and let an LLM judge compare them.
 *
 * Run from the repo root:
 *   yarn eval:longcontext                         # q1,q8,q4,q12,q14
 *   yarn eval:longcontext --queries q1,q8,q12 --seed 42
 *   yarn eval:longcontext --from-results eval/results/longcontext-<ts>.json
 *     (no API calls: re-price a saved run with the PRICE_* constants, rewrite the summary)
 *
 * - A (RAG) is the production question flow: ChapterRetrievalService with
 *   topK = 10, QuestionPromptService.buildPrompt with the retrieved chunks,
 *   then the LLM from createQuestionLlm. The gold query is the teacher focus.
 * - B (long-context) uses the same buildPrompt with no chunks, so its text is
 *   the A prompt up to "Context:", followed by the original PDFs of every
 *   pdfUploadId of the query. Same LLM instance, no retrieval.
 * - The judge is the same model. It sees the relevantChunkIds content (for
 *   Coverage) and the original PDFs (for Accuracy and Groundedness), with A and
 *   B shuffled into "Output 1" / "Output 2".
 * - Writes eval/results/longcontext-<timestamp>.json and eval/longcontext-summary.md.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { ConfigService } from '@nestjs/config';
import { createQuestionLlm } from '../backend/src/exam-generation/factories/create-question-llm.factory';
import { ChapterRetrievalService } from '../backend/src/exam-generation/services/chapter-retrieval.service';
import { QuestionGenerationGraphService } from '../backend/src/exam-generation/services/question-generation-graph.service';
import { QuestionPromptService } from '../backend/src/exam-generation/services/question-prompt.service';
import { QuestionValidationService } from '../backend/src/exam-generation/services/question-validation.service';
import type {
  DifficultyCounts,
  GeneratedQuestion,
  RetrievedChunk,
} from '../backend/src/exam-generation/types/question.types';
import { PrismaService } from '../backend/src/prisma/prisma.service';

const ROOT = join(__dirname, '..');
const EVAL_DIR = join(ROOT, 'eval');
const backendRequire = createRequire(join(ROOT, 'backend', 'package.json'));
// Same package instances the backend services use (eval/ has no node_modules).
const { Logger } = backendRequire('@nestjs/common');
const { HumanMessage } = backendRequire('@langchain/core/messages');
const { GoogleGenerativeAI } = backendRequire('@google/generative-ai');
backendRequire('dotenv').config({ path: join(ROOT, 'backend', '.env'), quiet: true });

// ─── Config ─────────────────────────────────────────────────────────────────

// USD per 1M tokens for GEMINI_MODEL. Thinking tokens are billed as output.
// TODO: fill in from the current Gemini price list; cost stays null until then.
const PRICE_INPUT_PER_1M_USD: number | null = null;
const PRICE_OUTPUT_PER_1M_USD: number | null = null;

const DEFAULT_QUERY_IDS = ['q1', 'q8', 'q4', 'q12', 'q14'];
const NUM_QUESTIONS = 5;
const DIFFICULTY_DIST = { easy: 40, medium: 40, hard: 20 };
// Must match retrieveContext in question-generation-graph.service.ts.
const TOP_K = 10;

const MAX_ATTEMPTS = 4;
const BASE_DELAY_MS = 2000;

// ─── Types ──────────────────────────────────────────────────────────────────

type GoldQuery = {
  id: string;
  source: string;
  query: string;
  pdfUploadIds: string[];
  relevantChunkIds: string[];
};

type CorpusChunk = { chunkId: string | null; content: string };

type Method = 'A' | 'B';

type Usage = {
  inputTokens: number;
  outputTokens: number;
  thinkingTokens: number;
  totalTokens: number;
};

type Validation =
  | { ok: true; questions: number }
  | { ok: false; error: string };

type RunResult = {
  latencyMs: number;
  retrieveMs?: number;
  generateMs: number;
  promptText: string;
  pdfUploadIds?: string[];
  retrievedChunks?: { chunkId?: string; score?: number }[];
  rawOutput: string;
  usage: Usage;
  costUsd: number | null;
  validation: Validation;
  attempts: number;
};

type Score = { score: number; reason: string };
type JudgeScores = { coverage: Score; accuracy: Score; groundedness: Score };

type JudgeResult = {
  mapping: Record<'Output 1' | 'Output 2', Method>;
  raw: Record<'Output 1' | 'Output 2', JudgeScores>;
  byMethod: Record<Method, JudgeScores>;
  rawOutput: string;
  usage: Usage;
  costUsd: number | null;
  latencyMs: number;
  attempts: number;
};

type Failure = { error: string; attempts: number };

type QueryRecord = {
  id: string;
  source: string;
  query: string;
  relevantChunkIds: string[];
  bRequestTokens: number | Failure;
  A: RunResult | Failure;
  B: RunResult | Failure;
  judge: JudgeResult | Failure | { skipped: string };
};

type DocInfo = {
  pdfUploadId: string;
  fileName: string;
  filePath: string;
  bytes: number;
  tokens: number | null;
};

type PdfDoc = DocInfo & { base64: string };

// ─── Helpers ────────────────────────────────────────────────────────────────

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

function parseArgs(argv: string[]): { queryIds: string[]; seed: number; fromResults?: string } {
  let queryIds = DEFAULT_QUERY_IDS;
  let seed = Date.now() % 2 ** 31;
  let fromResults: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split('=');
    const value = inline ?? argv[i + 1];
    if (flag === '--from-results') {
      fromResults = value;
      if (inline === undefined) i++;
    } else if (flag === '--queries') {
      queryIds = value.split(',').map((id) => id.trim()).filter(Boolean);
      if (inline === undefined) i++;
    } else if (flag === '--seed') {
      seed = Number(value);
      if (!Number.isInteger(seed)) throw new Error(`--seed must be an integer, got ${value}`);
      if (inline === undefined) i++;
    }
  }
  return { queryIds, seed, fromResults };
}

// mulberry32: small seeded PRNG so the A/B shuffle can be replayed with --seed.
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function errorText(error: unknown): string {
  if (error instanceof Error) {
    const cause = (error as { cause?: unknown }).cause;
    return cause instanceof Error ? `${error.message} (cause: ${cause.message})` : error.message;
  }
  return String(error);
}

class RetryableError extends Error {}

function isRetryable(error: unknown): boolean {
  if (error instanceof RetryableError) return true;
  const status =
    (error as { status?: number })?.status ??
    (error as { response?: { status?: number } })?.response?.status;
  if (status === 429 || (typeof status === 'number' && status >= 500)) return true;
  return /\b(429|500|502|503|504)\b|RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded|rate limit|quota/i.test(
    errorText(error),
  );
}

async function withRetry<T>(
  label: string,
  fn: () => Promise<T>,
): Promise<{ value: T; attempts: number }> {
  for (let attempt = 1; ; attempt++) {
    try {
      return { value: await fn(), attempts: attempt };
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS || !isRetryable(error)) {
        throw Object.assign(new Error(errorText(error)), { attempts: attempt });
      }
      const delay = BASE_DELAY_MS * 2 ** (attempt - 1) + Math.floor(Math.random() * 500);
      console.warn(`  ${label}: attempt ${attempt} failed (${errorText(error)}), retrying in ${delay}ms`);
      await sleep(delay);
    }
  }
}

function failure(error: unknown): Failure {
  return { error: errorText(error), attempts: (error as { attempts?: number }).attempts ?? 1 };
}

const isFailure = (value: unknown): value is Failure =>
  typeof value === 'object' && value !== null && 'error' in value;

function readUsage(response: unknown): Usage {
  const meta = (response as {
    usage_metadata?: { input_tokens?: number; output_tokens?: number; total_tokens?: number };
  }).usage_metadata;
  const inputTokens = meta?.input_tokens ?? 0;
  const outputTokens = meta?.output_tokens ?? 0;
  const totalTokens = meta?.total_tokens ?? 0;
  // LangChain maps usageMetadata to input = promptTokenCount and
  // output = candidatesTokenCount and drops thoughtsTokenCount; total still includes it.
  const thinkingTokens = Math.max(0, totalTokens - inputTokens - outputTokens);
  return { inputTokens, outputTokens, thinkingTokens, totalTokens };
}

function estimateCost(usage: Usage): number | null {
  if (PRICE_INPUT_PER_1M_USD === null || PRICE_OUTPUT_PER_1M_USD === null) return null;
  return (
    (usage.inputTokens * PRICE_INPUT_PER_1M_USD +
      (usage.outputTokens + usage.thinkingTokens) * PRICE_OUTPUT_PER_1M_USD) /
    1_000_000
  );
}

const responseText = (response: { content: unknown }): string =>
  typeof response.content === 'string' ? response.content : '';

function stripFences(text: string): string {
  return text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

const pdfPart = (doc: PdfDoc) => ({
  type: 'media',
  mimeType: 'application/pdf',
  data: doc.base64,
});

const inlinePdf = (doc: PdfDoc) => ({
  inlineData: { mimeType: 'application/pdf', data: doc.base64 },
});

// ─── Production pieces ──────────────────────────────────────────────────────

const promptService = new QuestionPromptService();
const validationService = new QuestionValidationService();
const parseQuestions = (
  QuestionGenerationGraphService.prototype as unknown as {
    parseAndValidateQuestions: (output: string, expected: number) => GeneratedQuestion[];
  }
).parseAndValidateQuestions;

const difficultyCounts: DifficultyCounts = promptService.allocateDifficultyCounts(
  NUM_QUESTIONS,
  promptService.normalizeDifficultyDistribution(DIFFICULTY_DIST),
);

function buildGenerationPrompt(chunks: RetrievedChunk[], query: string): string {
  return promptService.buildPrompt({
    chunks,
    numQuestions: NUM_QUESTIONS,
    difficultyCounts,
    focus: query,
  });
}

// Same checks as the generateQuestions node; a failure is recorded, not thrown.
function validate(rawOutput: string): Validation {
  try {
    const questions = parseQuestions(rawOutput, NUM_QUESTIONS);
    const { isValid, issues } = validationService.validateQuestions(questions);
    return isValid
      ? { ok: true, questions: questions.length }
      : { ok: false, error: `Validation failed: ${[...new Set(issues)].join(', ')}` };
  } catch (error) {
    return { ok: false, error: errorText(error) };
  }
}

// ─── A and B ────────────────────────────────────────────────────────────────

type Llm = ReturnType<typeof createQuestionLlm>['llm'];

async function runRag(
  q: GoldQuery,
  retrieval: ChapterRetrievalService,
  llm: Llm,
): Promise<RunResult> {
  const { value, attempts } = await withRetry(`${q.id} A`, async () => {
    const start = performance.now();
    const chunks = await retrieval.retrieveChunksByUploadIds({
      uploadIds: q.pdfUploadIds,
      topK: TOP_K,
      query: q.query,
    });
    const retrieveMs = performance.now() - start;
    const promptText = buildGenerationPrompt(chunks, q.query);
    const response = await llm.invoke(promptText);
    const latencyMs = performance.now() - start;
    return { chunks, retrieveMs, latencyMs, promptText, response };
  });
  const rawOutput = responseText(value.response);
  const usage = readUsage(value.response);
  return {
    latencyMs: Math.round(value.latencyMs),
    retrieveMs: Math.round(value.retrieveMs),
    generateMs: Math.round(value.latencyMs - value.retrieveMs),
    promptText: value.promptText,
    retrievedChunks: value.chunks.map((c) => ({ chunkId: c.chunkId, score: c.score })),
    rawOutput,
    usage,
    costUsd: estimateCost(usage),
    validation: validate(rawOutput),
    attempts,
  };
}

async function runLongContext(q: GoldQuery, docs: PdfDoc[], llm: Llm): Promise<RunResult> {
  const promptText = buildGenerationPrompt([], q.query);
  const message = new HumanMessage({
    content: [{ type: 'text', text: promptText }, ...docs.map(pdfPart)],
  });
  const { value, attempts } = await withRetry(`${q.id} B`, async () => {
    const start = performance.now();
    const response = await llm.invoke([message]);
    return { response, latencyMs: performance.now() - start };
  });
  const rawOutput = responseText(value.response);
  const usage = readUsage(value.response);
  return {
    latencyMs: Math.round(value.latencyMs),
    generateMs: Math.round(value.latencyMs),
    promptText,
    pdfUploadIds: docs.map((d) => d.pdfUploadId),
    rawOutput,
    usage,
    costUsd: estimateCost(usage),
    validation: validate(rawOutput),
    attempts,
  };
}

// ─── Judge ──────────────────────────────────────────────────────────────────

const CRITERIA = ['coverage', 'accuracy', 'groundedness'] as const;

function judgeInstructions(q: GoldQuery, relevant: CorpusChunk[]): string {
  const chunks = relevant
    .map((c, i) => `Reference chunk ${i + 1} (${c.chunkId}):\n${c.content}`)
    .join('\n\n');
  return [
    'You are grading two sets of Vietnamese multiple-choice questions generated for a teacher.',
    `Teacher focus (the topic the questions should be about): "${q.query}"`,
    `Each set was asked for exactly ${NUM_QUESTIONS} questions as a JSON array.`,
    'The two sets are labelled "Output 1" and "Output 2". Their order is random; do not favour either position or the longer output.',
    'Grade each output independently on three criteria, each an integer from 1 (worst) to 5 (best):',
    '- coverage: how many of the key ideas in the REFERENCE CHUNKS below are tested by the questions. 5 = all key ideas, 1 = almost none.',
    '- accuracy: are the questions, options, marked correct options and answers factually and mathematically correct? Check every marked correct option. 5 = no errors, 1 = many errors.',
    '- groundedness: is every concept and fact supported by the SOURCE DOCUMENTS (attached PDFs)? Changing numbers in an exercise is allowed and is not invention. 5 = fully supported, 1 = mostly invented.',
    'Note: the reference chunks are OCR text and may contain broken Vietnamese diacritics; judge their meaning.',
    'Return ONLY valid JSON (no markdown, no backticks) with this schema, reasons in one short Vietnamese sentence:',
    '{"Output 1":{"coverage":{"score":1,"reason":"..."},"accuracy":{"score":1,"reason":"..."},"groundedness":{"score":1,"reason":"..."}},"Output 2":{...same...}}',
    '',
    'REFERENCE CHUNKS:',
    chunks,
    '',
    'SOURCE DOCUMENTS (attached PDFs follow):',
  ].join('\n');
}

function parseJudge(text: string): Record<'Output 1' | 'Output 2', JudgeScores> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(text));
  } catch {
    throw new RetryableError(`Judge returned invalid JSON: ${text.slice(0, 200)}`);
  }
  const result = {} as Record<'Output 1' | 'Output 2', JudgeScores>;
  for (const label of ['Output 1', 'Output 2'] as const) {
    const entry = (parsed as Record<string, Record<string, Score>>)?.[label];
    const scores = {} as JudgeScores;
    for (const criterion of CRITERIA) {
      const item = entry?.[criterion];
      const score = Number(item?.score);
      if (!Number.isInteger(score) || score < 1 || score > 5) {
        throw new RetryableError(`Judge gave no valid ${criterion} score for ${label}`);
      }
      scores[criterion] = { score, reason: String(item?.reason ?? '') };
    }
    result[label] = scores;
  }
  return result;
}

async function runJudge(
  q: GoldQuery,
  relevant: CorpusChunk[],
  docs: PdfDoc[],
  outputs: Record<Method, string>,
  random: () => number,
  llm: Llm,
): Promise<JudgeResult> {
  const first: Method = random() < 0.5 ? 'A' : 'B';
  const mapping: JudgeResult['mapping'] = {
    'Output 1': first,
    'Output 2': first === 'A' ? 'B' : 'A',
  };
  const message = new HumanMessage({
    content: [
      { type: 'text', text: judgeInstructions(q, relevant) },
      ...docs.map(pdfPart),
      {
        type: 'text',
        text: `Output 1:\n${outputs[mapping['Output 1']]}\n\nOutput 2:\n${outputs[mapping['Output 2']]}`,
      },
    ],
  });
  const { value, attempts } = await withRetry(`${q.id} judge`, async () => {
    const start = performance.now();
    const response = await llm.invoke([message]);
    const latencyMs = performance.now() - start;
    const text = responseText(response);
    return { response, text, latencyMs, raw: parseJudge(text) };
  });
  const usage = readUsage(value.response);
  return {
    mapping,
    raw: value.raw,
    byMethod: {
      [mapping['Output 1']]: value.raw['Output 1'],
      [mapping['Output 2']]: value.raw['Output 2'],
    } as Record<Method, JudgeScores>,
    rawOutput: value.text,
    usage,
    costUsd: estimateCost(usage),
    latencyMs: Math.round(value.latencyMs),
    attempts,
  };
}

// ─── Documents ──────────────────────────────────────────────────────────────

async function loadDocs(uploadIds: string[], apiKey: string, model: string): Promise<Map<string, PdfDoc>> {
  const prisma = new PrismaService();
  const counter = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model });
  const docs = new Map<string, PdfDoc>();
  try {
    const records = await prisma.pdfUpload.findMany({
      where: { id: { in: uploadIds } },
      select: { id: true, fileName: true, filePath: true },
    });
    for (const id of uploadIds) {
      const record = records.find((r) => r.id === id);
      if (!record) throw new Error(`pdfUploadId ${id} is not in pdf_uploads`);
      const buffer = readFileSync(record.filePath);
      const doc: PdfDoc = {
        pdfUploadId: id,
        fileName: record.fileName,
        filePath: record.filePath,
        bytes: buffer.length,
        base64: buffer.toString('base64'),
        tokens: null,
      };
      try {
        const { value } = await withRetry(`countTokens ${record.fileName}`, () =>
          counter.countTokens({ contents: [{ role: 'user', parts: [inlinePdf(doc)] }] }),
        );
        doc.tokens = (value as { totalTokens: number }).totalTokens;
      } catch (error) {
        console.error(`  countTokens failed for ${record.fileName}: ${errorText(error)}`);
      }
      docs.set(id, doc);
    }
  } finally {
    await prisma.$disconnect();
  }
  return docs;
}

// ─── Summary ────────────────────────────────────────────────────────────────

const mean = (values: number[]) =>
  values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length;
function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
const fmt = (value: number | null | undefined, digits = 0) =>
  value === null || value === undefined ? '–' : value.toFixed(digits);
const fmtCost = (value: number | null | undefined) =>
  value === null || value === undefined ? 'chưa có giá' : `$${value.toFixed(5)}`;

function writeSummary(
  out: string,
  resultsFile: string,
  meta: { model: string; seed: number; startedAt: string },
  docs: DocInfo[],
  records: QueryRecord[],
): void {
  const lines: string[] = [];
  lines.push('# RAG (A) vs long-context (B)', '');
  lines.push(
    `Run ${meta.startedAt}, model \`${meta.model}\` for generation and judge, seed ${meta.seed}.`,
    `Raw results: \`eval/results/${basename(resultsFile)}\`.`,
    '',
    `Both methods use the production question prompt (\`QuestionPromptService.buildPrompt\`) with ${NUM_QUESTIONS} questions ` +
      `(${difficultyCounts.easy} easy, ${difficultyCounts.medium} medium, ${difficultyCounts.hard} hard) and the gold query as focus. ` +
      `A puts the top ${TOP_K} retrieved chunks after "Context:"; B puts the original PDFs there instead.`,
    '',
    'Notes:',
    '- A latency covers query embedding, Qdrant search and generation. B latency covers generation only; the PDFs are read from local disk once before the run.',
    '- Output tokens below include thinking tokens (derived as total − input − output), since Gemini bills them as output.',
    '- Only the pages picked at upload time were OCR-ed and indexed, so A can only see those pages while B sees every page of each PDF.',
    '- Scores are from a same-model LLM judge (1–5) with A/B shuffled into "Output 1" / "Output 2".',
    '',
  );

  lines.push('## Documents sent to B', '');
  lines.push('| pdfUploadId | File | Size (KB) | Tokens (countTokens) |', '|---|---|---:|---:|');
  for (const d of docs) {
    lines.push(`| \`${d.pdfUploadId}\` | ${d.fileName} | ${(d.bytes / 1024).toFixed(0)} | ${fmt(d.tokens)} |`);
  }
  lines.push('');

  lines.push('## Per query', '');
  lines.push(
    '| Query | Source | Method | Coverage | Accuracy | Groundedness | Latency (ms) | Input tok | Output tok | Cost | Passes production validation |',
    '|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
  );
  for (const r of records) {
    for (const method of ['A', 'B'] as const) {
      const run = r[method];
      const judge = 'byMethod' in r.judge ? r.judge.byMethod[method] : null;
      const head = `| ${r.id} | ${r.source} | ${method} |`;
      if (isFailure(run)) {
        lines.push(`${head} – | – | – | – | – | – | – | error: ${run.error.replace(/\|/g, '/').slice(0, 80)} |`);
        continue;
      }
      lines.push(
        `${head} ${fmt(judge?.coverage.score)} | ${fmt(judge?.accuracy.score)} | ${fmt(judge?.groundedness.score)} | ` +
          `${run.latencyMs} | ${run.usage.inputTokens} | ${run.usage.outputTokens + run.usage.thinkingTokens} | ` +
          `${fmtCost(run.costUsd)} | ${run.validation.ok ? 'yes' : `no (${run.validation.error.replace(/\|/g, '/').slice(0, 60)})`} |`,
      );
    }
  }
  lines.push('');

  lines.push('## Mean', '');
  lines.push(
    '| Method | Runs ok | Judged | Coverage | Accuracy | Groundedness | Latency (ms) | Latency median (ms) | Input tok | Output tok | Cost |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
  );
  for (const method of ['A', 'B'] as const) {
    const runs = records.map((r) => r[method]).filter((run): run is RunResult => !isFailure(run));
    const judged = records
      .map((r) => ('byMethod' in r.judge ? r.judge.byMethod[method] : null))
      .filter((j): j is JudgeScores => j !== null);
    const costs = runs.map((run) => run.costUsd);
    const meanCost = costs.some((c) => c === null) ? null : mean(costs as number[]);
    lines.push(
      `| ${method} | ${runs.length}/${records.length} | ${judged.length} | ` +
        CRITERIA.map((c) => fmt(mean(judged.map((j) => j[c].score)), 2)).join(' | ') +
        ` | ${fmt(mean(runs.map((run) => run.latencyMs)))} | ${fmt(median(runs.map((run) => run.latencyMs)))} | ` +
        `${fmt(mean(runs.map((run) => run.usage.inputTokens)))} | ` +
        `${fmt(mean(runs.map((run) => run.usage.outputTokens + run.usage.thinkingTokens)))} | ${fmtCost(meanCost)} |`,
    );
  }
  lines.push('');

  const errors = records.flatMap((r) =>
    (['A', 'B', 'judge'] as const)
      .map((key) => [key, r[key]] as const)
      .filter(([, value]) => isFailure(value) || 'skipped' in (value as object))
      .map(([key, value]) => `- ${r.id} ${key}: ${'skipped' in (value as object) ? (value as { skipped: string }).skipped : (value as Failure).error}`),
  );
  if (errors.length > 0) lines.push('## Errors', '', ...errors, '');

  writeFileSync(out, lines.join('\n'));
}

// Re-price a saved run with the current PRICE_* constants and rewrite the summary.
function resummarize(resultsFile: string): void {
  const data = JSON.parse(readFileSync(resultsFile, 'utf-8')) as {
    startedAt: string;
    model: string;
    seed: number;
    documents: DocInfo[];
    queries: QueryRecord[];
    pricing: { inputPer1MUsd: number | null; outputPer1MUsd: number | null };
  };
  for (const r of data.queries) {
    for (const item of [r.A, r.B, r.judge]) {
      if ('usage' in item) item.costUsd = estimateCost(item.usage);
    }
  }
  data.pricing = { inputPer1MUsd: PRICE_INPUT_PER_1M_USD, outputPer1MUsd: PRICE_OUTPUT_PER_1M_USD };
  writeFileSync(resultsFile, JSON.stringify(data, null, 2) + '\n');
  const summaryFile = join(EVAL_DIR, 'longcontext-summary.md');
  writeSummary(summaryFile, resultsFile, data, data.documents, data.queries);
  console.log(`Re-priced ${resultsFile}\nSaved ${summaryFile}`);
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  Logger.overrideLogger(['error', 'warn']); // hide the per-search log of the retrieval service
  const { queryIds, seed, fromResults } = parseArgs(process.argv.slice(2));
  if (fromResults) {
    resummarize(fromResults.startsWith('/') ? fromResults : join(ROOT, fromResults));
    return;
  }
  const startedAt = new Date().toISOString();

  const gold: GoldQuery[] = JSON.parse(readFileSync(join(EVAL_DIR, 'gold_queries.json'), 'utf-8'));
  const corpus: CorpusChunk[] = JSON.parse(readFileSync(join(EVAL_DIR, 'corpus_chunks.json'), 'utf-8'));
  const queries = queryIds.map((id) => {
    const q = gold.find((g) => g.id === id);
    if (!q) throw new Error(`Unknown query id ${id}`);
    return q;
  });
  const sources = new Set(queries.map((q) => q.source));
  if (sources.size < 2) console.warn(`Warning: all selected queries come from ${[...sources].join(', ')}`);

  const config = envConfig();
  const { llm, modelName } = createQuestionLlm(config);
  const retrieval = new ChapterRetrievalService(config);
  const random = seededRandom(seed);

  const uploadIds = [...new Set(queries.flatMap((q) => q.pdfUploadIds))];
  console.log(`Model ${modelName}, seed ${seed}, queries ${queryIds.join(', ')}`);
  console.log('Loading PDFs and counting tokens…');
  const docsById = await loadDocs(uploadIds, config.getOrThrow('GEMINI_API_KEY'), modelName);
  for (const d of docsById.values()) {
    console.log(`  ${d.fileName}: ${(d.bytes / 1024).toFixed(0)} KB, ${fmt(d.tokens)} tokens`);
  }
  const counter = new GoogleGenerativeAI(config.getOrThrow('GEMINI_API_KEY')).getGenerativeModel({
    model: modelName,
  });

  const records: QueryRecord[] = [];
  for (const q of queries) {
    console.log(`\n${q.id} [${q.source}] "${q.query}"`);
    const docs = q.pdfUploadIds.map((id) => docsById.get(id)!);
    const relevant = q.relevantChunkIds.map(
      (id) => corpus.find((c) => c.chunkId === id) ?? { chunkId: id, content: '(missing from corpus_chunks.json)' },
    );

    let bRequestTokens: number | Failure;
    try {
      const { value } = await withRetry(`${q.id} countTokens B`, () =>
        counter.countTokens({
          contents: [
            { role: 'user', parts: [{ text: buildGenerationPrompt([], q.query) }, ...docs.map(inlinePdf)] },
          ],
        }),
      );
      bRequestTokens = (value as { totalTokens: number }).totalTokens;
    } catch (error) {
      bRequestTokens = failure(error);
    }

    const A = await runRag(q, retrieval, llm).catch(failure);
    console.log(isFailure(A) ? `  A error: ${A.error}` : `  A ${A.latencyMs}ms, in ${A.usage.inputTokens}, out ${A.usage.outputTokens}+${A.usage.thinkingTokens}, valid ${A.validation.ok}`);
    const B = await runLongContext(q, docs, llm).catch(failure);
    console.log(isFailure(B) ? `  B error: ${B.error}` : `  B ${B.latencyMs}ms, in ${B.usage.inputTokens}, out ${B.usage.outputTokens}+${B.usage.thinkingTokens}, valid ${B.validation.ok}`);

    let judge: QueryRecord['judge'];
    if (isFailure(A) || isFailure(B)) {
      judge = { skipped: 'A or B failed' };
    } else {
      judge = await runJudge(q, relevant, docs, { A: A.rawOutput, B: B.rawOutput }, random, llm).catch(failure);
      if (isFailure(judge)) console.log(`  judge error: ${judge.error}`);
      else {
        for (const method of ['A', 'B'] as const) {
          const s = judge.byMethod[method];
          console.log(`  judge ${method}: coverage ${s.coverage.score}, accuracy ${s.accuracy.score}, groundedness ${s.groundedness.score}`);
        }
      }
    }

    records.push({
      id: q.id,
      source: q.source,
      query: q.query,
      relevantChunkIds: q.relevantChunkIds,
      bRequestTokens,
      A,
      B,
      judge,
    });
  }

  const resultsDir = join(EVAL_DIR, 'results');
  mkdirSync(resultsDir, { recursive: true });
  const stamp = startedAt.replace(/[:.]/g, '-');
  const resultsFile = join(resultsDir, `longcontext-${stamp}.json`);
  const docs = [...docsById.values()];
  writeFileSync(
    resultsFile,
    JSON.stringify(
      {
        startedAt,
        model: modelName,
        judgeModel: modelName,
        seed,
        queryIds,
        config: { numQuestions: NUM_QUESTIONS, difficultyDist: DIFFICULTY_DIST, difficultyCounts, topK: TOP_K },
        pricing: { inputPer1MUsd: PRICE_INPUT_PER_1M_USD, outputPer1MUsd: PRICE_OUTPUT_PER_1M_USD },
        documents: docs.map(({ base64: _base64, ...rest }) => rest),
        queries: records,
      },
      null,
      2,
    ) + '\n',
  );
  const summaryFile = join(EVAL_DIR, 'longcontext-summary.md');
  writeSummary(summaryFile, resultsFile, { model: modelName, seed, startedAt }, docs, records);
  console.log(`\nSaved ${resultsFile}\nSaved ${summaryFile}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
