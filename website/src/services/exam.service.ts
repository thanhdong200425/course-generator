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

export interface SaveCompleteExamPayload {
  subjectId?: string;
  chapterId?: string;
  title: string;
  totalQuestions: number;
  difficultyEasy: number;
  difficultyMedium: number;
  difficultyHard: number;
  questions: {
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    difficulty: string;
    explanation?: string;
  }[];
}

export async function postSaveExam(
  body: SaveCompleteExamPayload,
): Promise<unknown> {
  return axiosInstance.post(API_ENDPOINTS.EXAMS.GENERATE, body);
}

export function useSaveExamMutation(
  options?: Omit<
    UseMutationOptions<unknown, Error, SaveCompleteExamPayload>,
    "mutationFn"
  >,
): UseMutationResult<unknown, Error, SaveCompleteExamPayload> {
  return useMutation({
    mutationFn: postSaveExam,
    ...options,
  });
}

/**
 * Fetch all subjects
 */
export async function getSubjects(): Promise<any[]> {
  return axiosInstance.get(API_ENDPOINTS.SUBJECTS.BASE);
}

/**
 * Fetch chapters by subject ID
 */
export async function getChaptersBySubject(subjectId: string): Promise<any[]> {
  return axiosInstance.get(API_ENDPOINTS.CHAPTERS.BY_SUBJECT(subjectId));
}
