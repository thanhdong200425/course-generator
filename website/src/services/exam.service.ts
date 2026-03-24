import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import type {
  GeneratedQuestionResponse,
  GenerateQuestionsRequestBody,
} from "../types/dtos/generate-questions.dto";

/**
 * POST `/generate-questions` — shared axios instance (auth + response unwrap).
 * @see testmaker-backend ExamGenerationController
 */
export async function postGenerateQuestions(
  body: GenerateQuestionsRequestBody,
): Promise<GeneratedQuestionResponse[]> {
  const data = await axiosInstance.post(
    API_ENDPOINTS.EXAM_GENERATION.GENERATE_QUESTIONS,
    body,
  );
  return data as unknown as GeneratedQuestionResponse[];
}

export type GenerateQuestionsVariables = GenerateQuestionsRequestBody;

export function useGenerateQuestionsMutation(
  options?: Omit<
    UseMutationOptions<
      GeneratedQuestionResponse[],
      Error,
      GenerateQuestionsVariables
    >,
    "mutationFn"
  >,
): UseMutationResult<
  GeneratedQuestionResponse[],
  Error,
  GenerateQuestionsVariables
> {
  return useMutation({
    mutationFn: postGenerateQuestions,
    ...options,
  });
}
