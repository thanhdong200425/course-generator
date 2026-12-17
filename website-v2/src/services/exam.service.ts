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
import type {
  DifficultyLevel,
  Exam,
  ExamItem,
  Question,
} from "../types/models/exam.model";
import type {
  GeneratedQuestionResponse,
  GenerateQuestionsRequestBody,
} from "../types/dtos/generate-questions.dto";
import type { ExamListItem } from "../types/models/exam.model";
import type { QuestionSourceInfo } from "../types/models/question-source.model";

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
    /** Generation snapshot. Omitted for questions the teacher added by hand. */
    sourceInfo?: QuestionSourceInfo;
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

/* -------------------------------------------------------------------------- */
/* Exam editing mutations (ExamDetail inline edit)                            */
/* -------------------------------------------------------------------------- */

export interface UpdateExamPayload {
  title?: string;
  totalQuestions?: number;
  difficultyEasy?: number;
  difficultyMedium?: number;
  difficultyHard?: number;
}

/** PATCH `/exams/:id` — update exam metadata. */
export async function patchExam(
  id: string,
  body: UpdateExamPayload,
): Promise<Exam> {
  return axiosInstance.patch(
    API_ENDPOINTS.EXAMS.BY_ID(id),
    body,
  ) as unknown as Promise<Exam>;
}

export function useUpdateExamMutation(
  options?: Omit<
    UseMutationOptions<Exam, Error, { id: string; body: UpdateExamPayload }>,
    "mutationFn"
  >,
): UseMutationResult<Exam, Error, { id: string; body: UpdateExamPayload }> {
  return useMutation({
    mutationFn: ({ id, body }) => patchExam(id, body),
    ...options,
  });
}

/** Shape the questions controller accepts (DTO `question` maps to `name`). */
export interface CreateQuestionPayload {
  chapterId: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  difficulty: DifficultyLevel;
  explanation?: string;
}

export type UpdateQuestionPayload = Partial<CreateQuestionPayload>;

/** POST `/questions` — create a question in the bank. */
export async function postQuestion(
  body: CreateQuestionPayload,
): Promise<Question> {
  return axiosInstance.post(
    API_ENDPOINTS.QUESTIONS.BASE,
    body,
  ) as unknown as Promise<Question>;
}

export function useCreateQuestionMutation(
  options?: Omit<
    UseMutationOptions<Question, Error, CreateQuestionPayload>,
    "mutationFn"
  >,
): UseMutationResult<Question, Error, CreateQuestionPayload> {
  return useMutation({ mutationFn: postQuestion, ...options });
}

/** PATCH `/questions/:id` — update a question. */
export async function patchQuestion(
  id: string,
  body: UpdateQuestionPayload,
): Promise<Question> {
  return axiosInstance.patch(
    API_ENDPOINTS.QUESTIONS.BY_ID(id),
    body,
  ) as unknown as Promise<Question>;
}

export function useUpdateQuestionMutation(
  options?: Omit<
    UseMutationOptions<
      Question,
      Error,
      { id: string; body: UpdateQuestionPayload }
    >,
    "mutationFn"
  >,
): UseMutationResult<
  Question,
  Error,
  { id: string; body: UpdateQuestionPayload }
> {
  return useMutation({
    mutationFn: ({ id, body }) => patchQuestion(id, body),
    ...options,
  });
}

/** POST `/exam-questions` — link a question to an exam at a position. */
export async function postExamQuestion(body: {
  examId: string;
  questionId: string;
  orderIndex: number;
}): Promise<ExamItem> {
  return axiosInstance.post(
    API_ENDPOINTS.EXAM_QUESTIONS.BASE,
    body,
  ) as unknown as Promise<ExamItem>;
}

export function useCreateExamQuestionMutation(
  options?: Omit<
    UseMutationOptions<
      ExamItem,
      Error,
      { examId: string; questionId: string; orderIndex: number }
    >,
    "mutationFn"
  >,
): UseMutationResult<
  ExamItem,
  Error,
  { examId: string; questionId: string; orderIndex: number }
> {
  return useMutation({ mutationFn: postExamQuestion, ...options });
}

/** DELETE `/exam-questions/:id` — unlink a question from an exam. */
export async function deleteExamQuestion(id: string): Promise<void> {
  await axiosInstance.delete(API_ENDPOINTS.EXAM_QUESTIONS.BY_ID(id));
}

export function useDeleteExamQuestionMutation(
  options?: Omit<UseMutationOptions<void, Error, string>, "mutationFn">,
): UseMutationResult<void, Error, string> {
  return useMutation({ mutationFn: deleteExamQuestion, ...options });
}

/** PATCH `/exam-questions/reorder` — persist a new question order. */
export async function reorderExamQuestions(body: {
  examId: string;
  orderedItemIds: string[];
}): Promise<ExamItem[]> {
  return axiosInstance.patch(
    API_ENDPOINTS.EXAM_QUESTIONS.REORDER,
    body,
  ) as unknown as Promise<ExamItem[]>;
}

export function useReorderExamQuestionsMutation(
  options?: Omit<
    UseMutationOptions<
      ExamItem[],
      Error,
      { examId: string; orderedItemIds: string[] }
    >,
    "mutationFn"
  >,
): UseMutationResult<
  ExamItem[],
  Error,
  { examId: string; orderedItemIds: string[] }
> {
  return useMutation({ mutationFn: reorderExamQuestions, ...options });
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
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- copied from the old app; Phase 2 types it
export async function getSubjects(): Promise<any[]> {
  return axiosInstance.get(API_ENDPOINTS.SUBJECTS.BASE);
}

/**
 * Fetch chapters by subject ID
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- copied from the old app; Phase 2 types it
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
