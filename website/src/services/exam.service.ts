import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import type { Exam } from "../types/models/exam.model";
import type {
  GeneratedQuestionResponse,
  GenerateQuestionsRequestBody,
} from "../types/dtos/generate-questions.dto";
import type { ExamListItem } from "../types/models/exam.model";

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
 * GET `/exams` — returns all exams with subject relation included.
 */
export async function getExams(): Promise<ExamListItem[]> {
  const data = await axiosInstance.get(API_ENDPOINTS.EXAMS.BASE);
  return data as unknown as ExamListItem[];
}

export function useExamsQuery(
  options?: Omit<
    UseQueryOptions<ExamListItem[], Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<ExamListItem[], Error> {
  return useQuery({
    queryKey: ["exams"],
    queryFn: getExams,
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

/**
 * GET `/exams/:id` — returns a single exam with its questions.
 */
export async function getExamById(id: string): Promise<Exam> {
  return axiosInstance.get<Exam>(
    API_ENDPOINTS.EXAMS.BY_ID(id),
  ) as unknown as Promise<Exam>;
}

export function useExamByIdQuery(
  id: string,
  options?: Omit<UseQueryOptions<Exam, Error>, "queryKey" | "queryFn">,
): UseQueryResult<Exam, Error> {
  return useQuery({
    queryKey: ["exam", id],
    queryFn: () => getExamById(id),
    enabled: !!id,
    ...options,
  });
}
