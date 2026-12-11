import { ConfigService } from '@nestjs/config';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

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
