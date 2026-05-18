import { useMutation, useQuery, type UseMutationOptions, type UseMutationResult } from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import type { 
  CreateExamSessionRequest, 
  CreateExamSessionResponse,
  GetExamSessionByCodeResponse,
  StartExamSessionResponse,
  SubmitExamRequest,
  SubmitExamResponse
} from "../types/dtos/exam-session.dto";

/**
 * POST `/exam-sessions` — Create a new exam session
 */
export async function postCreateExamSession(
  body: CreateExamSessionRequest,
): Promise<CreateExamSessionResponse> {
  const data = await axiosInstance.post(
    API_ENDPOINTS.EXAM_SESSIONS.BASE,
    body,
  );
  return data as unknown as CreateExamSessionResponse;
}

export function useCreateExamSessionMutation(
  options?: Omit<
    UseMutationOptions<
      CreateExamSessionResponse,
      Error,
      CreateExamSessionRequest
    >,
    "mutationFn"
  >,
): UseMutationResult<
  CreateExamSessionResponse,
  Error,
  CreateExamSessionRequest
> {
  return useMutation({
    mutationFn: postCreateExamSession,
    ...options,
  });
}

/**
 * GET `/exam-sessions/generate-code` — Generate a unique invite code
 */
export async function getGeneratedCode(): Promise<{ inviteCode: string }> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.EXAM_SESSIONS.GENERATE_CODE
  );
  return data as unknown as { inviteCode: string };
}

export function useGenerateCodeQuery(enabled: boolean) {
  return useQuery({
    queryKey: ["generate-code"],
    queryFn: getGeneratedCode,
    enabled,
    staleTime: 0, // Always get a new one
  });
}

/**
 * POST `/exam-sessions/:id/start` — Student starts the exam
 */
export async function postStartExamSession(
  sessionId: string,
): Promise<StartExamSessionResponse> {
  const data = await axiosInstance.post(
    API_ENDPOINTS.EXAM_SESSIONS.START(sessionId),
  );
  return data as unknown as StartExamSessionResponse;
}

export function useStartExamSessionMutation(
  options?: Omit<
    UseMutationOptions<
      StartExamSessionResponse,
      Error,
      string
    >,
    "mutationFn"
  >,
): UseMutationResult<
  StartExamSessionResponse,
  Error,
  string
> {
  return useMutation({
    mutationFn: postStartExamSession,
    ...options,
  });
}

/**
 * GET `/exam-sessions/code/:code` — Get session by code
 */
export async function getExamSessionByCode(
  code: string,
): Promise<GetExamSessionByCodeResponse> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.EXAM_SESSIONS.BY_CODE(code),
  );
  return data as unknown as GetExamSessionByCodeResponse;
}

export function useExamSessionByCodeQuery(code: string) {
  return useQuery({
    queryKey: ["exam-session", code],
    queryFn: () => getExamSessionByCode(code),
    enabled: !!code,
  });
}

/**
 * POST `/exam-sessions/:id/submit` — Student submits the exam
 */
export async function postSubmitExamSession(
  sessionId: string,
  body: SubmitExamRequest,
): Promise<SubmitExamResponse> {
  const data = await axiosInstance.post(
    API_ENDPOINTS.EXAM_SESSIONS.SUBMIT(sessionId),
    body,
  );
  return data as unknown as SubmitExamResponse;
}

export function useSubmitExamSessionMutation(
  options?: Omit<
    UseMutationOptions<
      SubmitExamResponse,
      Error,
      { sessionId: string; body: SubmitExamRequest }
    >,
    "mutationFn"
  >,
): UseMutationResult<
  SubmitExamResponse,
  Error,
  { sessionId: string; body: SubmitExamRequest }
> {
  return useMutation({
    mutationFn: ({ sessionId, body }) => postSubmitExamSession(sessionId, body),
    ...options,
  });
}
