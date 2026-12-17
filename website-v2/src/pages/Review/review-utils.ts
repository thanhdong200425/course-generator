import type { SaveCompleteExamPayload } from "@/services/exam.service"
import type { GeneratedQuestionResponse } from "@/types/dtos/generate-questions.dto"
import type { QuestionFormField } from "@/types/models/review-form.model"

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const

export const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

/** i18n key of a difficulty label (existing keys `difficulty.easy` …). */
export const difficultyLabelKey = (d: Difficulty) => `difficulty.${d.toLowerCase()}`

/**
 * Token classes per difficulty: soft background + strong text.
 * Easy = green, Medium = amber, Hard = red (same meaning as the old app).
 */
export const DIFFICULTY_TONE: Record<Difficulty, string> = {
  Easy: "bg-success-soft text-success",
  Medium: "bg-warning-soft text-warning",
  Hard: "bg-destructive-soft text-destructive",
}

export interface DifficultyCounts {
  easy: number
  medium: number
  hard: number
}

export function countDifficulties(questions: Pick<QuestionFormField, "difficulty">[]): DifficultyCounts {
  const counts: DifficultyCounts = { easy: 0, medium: 0, hard: 0 }
  for (const q of questions) {
    if (q.difficulty === "Easy") counts.easy++
    else if (q.difficulty === "Medium") counts.medium++
    else if (q.difficulty === "Hard") counts.hard++
  }
  return counts
}

/**
 * Body of POST /exams/generate. Same shape as the old SaveExamModal.
 * The 3 counts come from the current questions, so a changed difficulty is counted right.
 */
export function buildSavePayload(title: string, questions: QuestionFormField[]): SaveCompleteExamPayload {
  const counts = countDifficulties(questions)
  return {
    title,
    totalQuestions: questions.length,
    difficultyEasy: counts.easy,
    difficultyMedium: counts.medium,
    difficultyHard: counts.hard,
    questions: questions.map((q) => ({
      question: q.text,
      optionA: q.options[0]?.text ?? "",
      optionB: q.options[1]?.text ?? "",
      optionC: q.options[2]?.text ?? "",
      optionD: q.options[3]?.text ?? "",
      correctAnswer: OPTION_LETTERS[q.correctIndex] ?? "A",
      difficulty: q.difficulty.toUpperCase(),
      explanation: q.explanation,
      // Hand-added questions have no snapshot, so the field is left off the body.
      ...(q.sourceInfo ? { sourceInfo: q.sourceInfo } : {}),
    })),
  }
}

/**
 * A light check of a job result before we trust it.
 * Why: the result comes from the network (or old storage) as `unknown[]`.
 * transformQuestions() would crash on an item without `options` or `difficulty`.
 */
export function isGeneratedQuestionList(value: unknown): value is GeneratedQuestionResponse[] {
  return (
    Array.isArray(value) &&
    value.every(
      (q) =>
        typeof q === "object" &&
        q !== null &&
        typeof (q as GeneratedQuestionResponse).question === "string" &&
        typeof (q as GeneratedQuestionResponse).difficulty === "string" &&
        Array.isArray((q as GeneratedQuestionResponse).options) &&
        Array.isArray((q as GeneratedQuestionResponse).correctOptions),
    )
  )
}
