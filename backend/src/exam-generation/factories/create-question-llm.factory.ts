import { ConfigService } from '@nestjs/config';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { z } from 'zod';

/**
 * Builds the chat model for question and slide generation.
 * Uses Gemini via `@langchain/google-genai` (needs `GEMINI_API_KEY`).
 */
export function createQuestionLlm(configService: ConfigService): {
  llm: BaseChatModel;
  modelName: string;
} {
  const apiKey = configService.getOrThrow<string>('GEMINI_API_KEY');
  const modelName =
    configService.get<string>('GEMINI_MODEL')?.trim() ?? 'gemini-2.5-flash';

  const llm = new ChatGoogleGenerativeAI({
    apiKey,
    model: modelName,
  });

  return { llm, modelName };
}

/**
 * Gemini structured output requires a top-level object, so questions are wrapped.
 * `includeRaw` keeps the model message, including `usage_metadata` token counts.
 */
export const generatedQuestionItemSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  answer: z.string(),
  correctOptions: z.array(z.string()).length(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  sourceChunkLabels: z.array(z.string()),
  sourceQuote: z.string(),
});

export const generatedQuestionsResponseSchema = z.object({
  questions: z.array(generatedQuestionItemSchema),
});

export type GeneratedQuestionsResponse = z.infer<
  typeof generatedQuestionsResponseSchema
>;

export function createStructuredQuestionLlm(llm: BaseChatModel) {
  return llm.withStructuredOutput(generatedQuestionsResponseSchema, {
    includeRaw: true,
  });
}

export type StructuredQuestionLlm = ReturnType<
  typeof createStructuredQuestionLlm
>;
