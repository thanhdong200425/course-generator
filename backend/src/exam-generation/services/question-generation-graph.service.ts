import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { Annotation, StateGraph } from '@langchain/langgraph';
import { ConfigService } from '@nestjs/config';
import {
  createQuestionLlm,
  createStructuredQuestionLlm,
  type StructuredQuestionLlm,
} from '../factories/create-question-llm.factory';
import { ChapterRetrievalService } from './chapter-retrieval.service';
import { QuestionPromptService } from './question-prompt.service';
import {
  DifficultyCounts,
  DifficultyDistribution,
  DifficultyLevel,
  GeneratedQuestion,
  ParsedQuestionDraft,
  RetrievedChunk,
} from '../types/question.types';
import { QuestionValidationService } from './question-validation.service';
import { QuestionSourceService } from './question-source.service';

export interface QuestionGenerationUsage {
  promptTokens: number;
  completionTokens: number;
}

const QuestionGenerationState = Annotation.Root({
  uploadIds: Annotation<string[]>,
  numQuestions: Annotation<number>,
  difficultyDist: Annotation<DifficultyDistribution>,
  difficultyCounts: Annotation<DifficultyCounts>,
  chunks: Annotation<RetrievedChunk[]>,
  prompt: Annotation<string>,
  rawModelOutput: Annotation<string>,
  questions: Annotation<GeneratedQuestion[]>,
  query: Annotation<string>,
  focus: Annotation<string>,
  usage: Annotation<QuestionGenerationUsage>,
});

@Injectable()
export class QuestionGenerationGraphService {
  private readonly structuredLlm: StructuredQuestionLlm;
  private readonly modelLabel: string;

  constructor(
    private readonly chapterRetrievalService: ChapterRetrievalService,
    private readonly questionPromptService: QuestionPromptService,
    private readonly configService: ConfigService,
    private readonly questionValidationService: QuestionValidationService,
    private readonly questionSourceService: QuestionSourceService,
  ) {
    const { llm, modelName } = createQuestionLlm(configService);
    this.structuredLlm = createStructuredQuestionLlm(llm);
    this.modelLabel = modelName;
  }

  async run(
    input: {
      uploadIds: string[];
      numQuestions: number;
      difficultyDist: DifficultyDistribution;
      focus?: string;
    },
    options?: {
      onProgress?: (progress: number) => Promise<void>;
    },
  ): Promise<{
    questions: GeneratedQuestion[];
    usage: QuestionGenerationUsage;
    model: string;
  }> {
    const report = async (pct: number) => {
      if (options?.onProgress) await options.onProgress(pct);
    };

    const normalizedDist =
      this.questionPromptService.normalizeDifficultyDistribution(
        input.difficultyDist,
      );
    const difficultyCounts =
      this.questionPromptService.allocateDifficultyCounts(
        input.numQuestions,
        normalizedDist,
      );

    const graph = new StateGraph(QuestionGenerationState)
      .addNode('buildQuery', async (state) => {
        // A teacher-supplied focus is the strongest relevance signal we have:
        // it drives the Qdrant vector search.
        // Fall back to a generic query when the teacher leaves it blank.
        const focus = state.focus?.trim();
        const query =
          focus && focus.length > 0
            ? focus
            : 'key concepts, definitions, theories, and important facts suitable for academic exam questions';
        await report(10);
        return { query };
      })
      .addNode('retrieveContext', async (state) => {
        const chunks =
          await this.chapterRetrievalService.retrieveChunksByUploadIds({
            uploadIds: state.uploadIds,
            topK: 10,
            query: state.query,
          });
        await report(30);
        return { chunks };
      })
      .addNode('buildPrompt', async (state) => {
        const prompt = this.questionPromptService.buildPrompt({
          chunks: state.chunks ?? [],
          numQuestions: state.numQuestions,
          difficultyCounts: state.difficultyCounts,
          focus: state.focus,
        });
        await report(60);
        return { prompt };
      })
      .addNode('generateQuestions', async (state) => {
        let parsedOutput: unknown;
        let rawModelOutput = '';
        let usage: QuestionGenerationUsage = {
          promptTokens: 0,
          completionTokens: 0,
        };
        try {
          const response = await this.structuredLlm.invoke(state.prompt);
          parsedOutput = response.parsed;
          rawModelOutput = JSON.stringify(response.parsed ?? null);
          const meta = (
            response.raw as {
              usage_metadata?: {
                input_tokens?: number;
                output_tokens?: number;
              };
            }
          ).usage_metadata;
          usage = {
            promptTokens: meta?.input_tokens ?? 0,
            completionTokens: meta?.output_tokens ?? 0,
          };
        } catch (error: unknown) {
          console.error('[CRITICAL ERROR] LLM execution failed:', error);
          if (
            typeof error === 'object' &&
            error !== null &&
            'response' in error
          ) {
            console.error(
              '[DETAILS] Response Data:',
              JSON.stringify(
                (error as { response?: { data?: unknown } }).response?.data,
                null,
                2,
              ),
            );
          }
          throw new ServiceUnavailableException(
            'Failed to generate questions from Gemini.',
          );
        }

        const drafts = this.parseAndValidateQuestions(
          parsedOutput,
          state.numQuestions,
        );

        const { isValid, issues } =
          this.questionValidationService.validateQuestions(drafts);
        if (!isValid) {
          const uniqueIssues = [...new Set(issues)];
          const issueSummary = uniqueIssues.join(', ');
          console.error('[VALIDATION FAILED]', {
            numQuestions: drafts.length,
            issues: uniqueIssues,
          });
          throw new ServiceUnavailableException(
            `Validation failed: [${issueSummary}] found in ${drafts.length} generated questions.`,
          );
        }

        const questions = await this.questionSourceService.attachSourceInfo(
          drafts,
          state.chunks ?? [],
        );

        await report(85);
        return { rawModelOutput, questions, usage };
      })
      .addEdge('__start__', 'buildQuery')
      .addEdge('buildQuery', 'retrieveContext')
      .addEdge('retrieveContext', 'buildPrompt')
      .addEdge('buildPrompt', 'generateQuestions')
      .addEdge('generateQuestions', '__end__')
      .compile();

    const result = await graph.invoke({
      uploadIds: input.uploadIds,
      numQuestions: input.numQuestions,
      difficultyDist: normalizedDist,
      difficultyCounts,
      chunks: [],
      prompt: '',
      rawModelOutput: '',
      questions: [],
      query: '',
      focus: input.focus ?? '',
      usage: { promptTokens: 0, completionTokens: 0 },
    });

    return {
      questions: result.questions,
      usage: result.usage,
      model: this.modelLabel,
    };
  }

  /**
   * Accepts the object from structured output. A string is still accepted
   * because the eval harness calls this private method with raw model text.
   */
  private parseAndValidateQuestions(
    modelOutput: unknown,
    expectedCount: number,
  ): ParsedQuestionDraft[] {
    const parsed = this.unwrapModelOutput(modelOutput);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('questions' in parsed) ||
      !Array.isArray((parsed as { questions: unknown }).questions)
    ) {
      throw new ServiceUnavailableException(
        'The model response must be a JSON object with a questions array.',
      );
    }

    const validated = (parsed as { questions: unknown[] }).questions.map(
      (item) => {
        if (typeof item !== 'object' || item === null) {
          throw new ServiceUnavailableException(
            'Question item must be an object.',
          );
        }

        const record = item as Record<string, unknown>;
        const {
          question,
          options,
          answer,
          correctOptions: correctOptionsRaw,
          difficulty,
          sourceChunkLabels,
          sourceQuote,
        } = record;

        if (typeof question !== 'string' || !question.trim()) {
          throw new ServiceUnavailableException(
            'Question text is missing or invalid.',
          );
        }
        if (!Array.isArray(options) || options.length !== 4) {
          throw new ServiceUnavailableException(
            'Each question must include exactly 4 options.',
          );
        }
        if (
          !options.every(
            (opt) => typeof opt === 'string' && opt.trim().length > 0,
          )
        ) {
          throw new ServiceUnavailableException(
            'All options must be non-empty strings.',
          );
        }
        if (typeof answer !== 'string' || !answer.trim()) {
          throw new ServiceUnavailableException(
            'Question answer is missing or invalid.',
          );
        }
        if (
          !Array.isArray(correctOptionsRaw) ||
          correctOptionsRaw.length !== 1 ||
          typeof correctOptionsRaw[0] !== 'string' ||
          !correctOptionsRaw[0].trim()
        ) {
          throw new ServiceUnavailableException(
            'Each question must include correctOptions as an array of exactly one non-empty string.',
          );
        }
        const correctOption = correctOptionsRaw[0];
        if (!options.includes(correctOption)) {
          throw new ServiceUnavailableException(
            'Each correctOptions entry must match one option verbatim.',
          );
        }
        if (!isDifficultyLevel(difficulty)) {
          throw new ServiceUnavailableException(
            'Each question must include a difficulty of "easy", "medium", or "hard".',
          );
        }
        if (
          !Array.isArray(sourceChunkLabels) ||
          !sourceChunkLabels.every((label) => typeof label === 'string')
        ) {
          throw new ServiceUnavailableException(
            'Each question must include sourceChunkLabels as an array of strings.',
          );
        }
        if (typeof sourceQuote !== 'string') {
          throw new ServiceUnavailableException(
            'Each question must include sourceQuote as a string.',
          );
        }

        return {
          question,
          options: options as [string, string, string, string],
          answer: answer.trim(),
          correctOptions: [correctOption],
          difficulty,
          sourceChunkLabels,
          sourceQuote,
        };
      },
    );

    if (validated.length !== expectedCount) {
      throw new ServiceUnavailableException(
        `Expected ${expectedCount} generated questions, got ${validated.length}.`,
      );
    }

    return validated;
  }

  private unwrapModelOutput(modelOutput: unknown): unknown {
    if (typeof modelOutput !== 'string') return modelOutput;
    const normalized = modelOutput
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(normalized);
    } catch {
      throw new ServiceUnavailableException(
        'The model returned invalid JSON for generated questions.',
      );
    }
  }
}

function isDifficultyLevel(value: unknown): value is DifficultyLevel {
  return value === 'easy' || value === 'medium' || value === 'hard';
}
