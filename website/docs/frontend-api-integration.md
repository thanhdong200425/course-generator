# Frontend API integration guide

This document describes how we connect the React app to the NestJS API: where code lives, naming conventions, and the standard pattern (types → HTTP function → React Query hook).

## Layout

| Area | Path | Responsibility |
|------|------|----------------|
| HTTP client | `src/api/axios.instance.ts` | Base URL (`VITE_API_URL`), Bearer token, unwrap `response.data`, 401 handling |
| Route constants | `src/api/endpoints.ts` | All path strings and parameterized builders (`BY_ID(id)`, etc.) |
| Request/response shapes | `src/types/dtos/` | Payloads and API-specific types (suffix with `.dto.ts` where helpful) |
| Domain models | `src/types/models/` | Shared app models used across pages |
| Server operations | `src/services/*.service.ts` | `async` HTTP calls + `useQuery` / `useMutation` wrappers |

Keep pages thin: they compose UI and call hooks from `src/services/`. Avoid raw `axios` or duplicated URLs in components.

## Adding a new endpoint

1. **Register the path** in `src/api/endpoints.ts` under the right group (`EXAMS`, `AUTH`, …). Use a function for dynamic segments: `BY_ID: (id: string) => \`/exams/${id}\``.
2. **Define TypeScript types** for the body and response in `src/types/dtos/` (or extend an existing DTO file).
3. **Implement the HTTP call** in the appropriate service file (e.g. `exam.service.ts`), using `axiosInstance` from `axios.instance.ts`:

   ```ts
   export async function postExample(body: ExamplePayload): Promise<ExampleResponse> {
     const data = await axiosInstance.post(API_ENDPOINTS.EXAMS.BASE, body);
     return data as unknown as ExampleResponse;
   }
   ```

   Match how the backend serializes data (Prisma often returns nested objects; align field names with the controller DTOs).

4. **Expose a React Query hook** next to the function:

   - **Queries:** `useQuery({ queryKey: [...], queryFn: () => getThing(id), enabled: !!id })`
   - **Mutations:** `useMutation({ mutationFn: postThing, ...options })`

   Import types from `@tanstack/react-query` (`UseMutationOptions`, `UseQueryOptions`, etc.) and use `Omit<..., "mutationFn" | "queryFn">` so callers can pass `onSuccess`, `onError`, `enabled`, etc.

## Example: mutation pattern (save complete exam)

This pattern is already implemented in `src/services/exam.service.ts` — use it as a template for new POST/PUT operations.

**Payload + POST function + mutation hook:**

```ts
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
```

**In a page:** import `useSaveExamMutation`, call `mutate(payload)` or `mutateAsync`, and handle loading/error via the mutation result or callbacks.

### Tightening types

Replace `unknown` with the real response type once the backend contract is fixed (see controller / OpenAPI / shared package). Prefer explicit interfaces over `any`.

## Authentication

Protected routes require a JWT. The axios instance attaches `Authorization: Bearer …` from storage (`auth_token`). If an endpoint is **public** (e.g. future student join-by-code), confirm with backend whether it stays unauthenticated or uses a different mechanism.

## Conventions

- **One service file per domain** where practical (`exam.service.ts`, `auth.service.ts`, …). Split only when a file grows unwieldy.
- **Query keys:** use stable arrays, e.g. `["exams"]`, `["exam", id]` — include all variables that change the payload.
- **Errors:** rely on thrown `Error` from axios; pages can show toast/UI based on `mutation.isError` or `query.isError`.
- **HeroUI + Tailwind** for UI; no API calls inside presentational-only components if the logic can live in a parent + service hook.

## Student exam flow (Join → Lobby → Take → Result)

Screens under `src/pages/JoinExam`, `ExamLobby`, `TakeExam`, and `ExamResult` currently use **mock data**. Replacing mocks requires agreed backend routes (invite code resolution, exam payload without answers for students, submit attempt, scoring response). Until those exist, keep types and hooks in `src/services/` aligned with the real API contract once defined.
