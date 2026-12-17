import type { DifficultyLevel, Exam, ExamItem, Question } from "@/types/models/exam.model"
import type { QuestionFormField } from "@/types/models/review-form.model"
import { OPTION_LETTERS, type Difficulty } from "@/pages/Review/review-utils"

// Helpers of the Exam detail page. The edit + save logic is ported from the old
// website/src/pages/ExamDetail/ExamDetail.tsx (same steps, same checks).

export type DifficultyFilterValue = "all" | "easy" | "medium" | "hard"
export type DifficultySort = "original" | "asc" | "desc"

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = { EASY: 0, MEDIUM: 1, HARD: 2 }

/** Form question shape: the Review shape plus hidden ids for the save diff. */
export type EditFormQuestion = QuestionFormField & {
  itemId: string | null
  questionId: string | null
}

/** Shape sent to the questions API (PATCH / POST). */
export interface QuestionBody {
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctAnswer: string
  difficulty: DifficultyLevel
  explanation?: string
}

export const toFormDifficulty = (d: DifficultyLevel): Difficulty => (d === "EASY" ? "Easy" : d === "HARD" ? "Hard" : "Medium")

const toModelDifficulty = (d: Difficulty): DifficultyLevel => (d === "Easy" ? "EASY" : d === "Hard" ? "HARD" : "MEDIUM")

/** Exam items in their saved order (by orderIndex). */
export const sortedItems = (exam: Exam): ExamItem[] => (exam.examItems ?? []).slice().sort((a, b) => a.orderIndex - b.orderIndex)

/**
 * Index (0–3) of the correct option. `correctAnswer` is usually a letter ("A"–"D").
 * Old data may hold the option text instead, so we also match by text. Fallback: 0.
 */
export function correctIndexOf(q: Question): number {
  const byLetter = OPTION_LETTERS.indexOf(q.correctAnswer?.trim().toUpperCase() as (typeof OPTION_LETTERS)[number])
  if (byLetter >= 0) return byLetter
  const byText = [q.optionA, q.optionB, q.optionC, q.optionD].findIndex((o) => o === q.correctAnswer)
  return byText >= 0 ? byText : 0
}

/** Build the react-hook-form questions (with the id metadata) from an exam. */
export const buildFormQuestions = (exam: Exam): EditFormQuestion[] =>
  sortedItems(exam).map((it) => {
    const q = it.question
    return {
      itemId: it.id,
      questionId: q.id,
      text: q.name,
      difficulty: toFormDifficulty(q.difficulty),
      explanation: q.explanation ?? "",
      correctIndex: correctIndexOf(q),
      options: [q.optionA, q.optionB, q.optionC, q.optionD].map((text) => ({ text })),
      ...(q.sourceInfo ? { sourceInfo: q.sourceInfo } : {}),
    }
  })

/**
 * Body for POST /questions and PATCH /questions/:id.
 * sourceInfo is left out: the update route rejects fields it does not declare,
 * and a question the teacher adds by hand has no source.
 */
export function toQuestionBody(q: QuestionFormField): QuestionBody {
  const opts = [0, 1, 2, 3].map((k) => q.options[k]?.text ?? "")
  return {
    question: q.text,
    optionA: opts[0],
    optionB: opts[1],
    optionC: opts[2],
    optionD: opts[3],
    correctAnswer: OPTION_LETTERS[q.correctIndex] ?? "A",
    difficulty: toModelDifficulty(q.difficulty),
    explanation: q.explanation || undefined,
  }
}

/** True when the body differs from the saved question. */
export const isQuestionChanged = (q: Question, body: QuestionBody): boolean =>
  q.name !== body.question ||
  q.optionA !== body.optionA ||
  q.optionB !== body.optionB ||
  q.optionC !== body.optionC ||
  q.optionD !== body.optionD ||
  q.correctAnswer !== body.correctAnswer ||
  q.difficulty !== body.difficulty ||
  (q.explanation ?? "") !== (body.explanation ?? "")

/** True when a question has no text or a missing option (the save is blocked then). */
export const isQuestionIncomplete = (q: QuestionFormField): boolean => !q.text.trim() || [0, 1, 2, 3].some((k) => !q.options[k]?.text.trim())

/** A question the teacher adds by hand. No ids and no sourceInfo, so the card shows no Source button. */
export const blankFormQuestion = (): EditFormQuestion => ({
  itemId: null,
  questionId: null,
  text: "",
  difficulty: "Medium",
  explanation: "",
  correctIndex: 0,
  options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
})

/** A saved question with its position (1-based) in the exam. */
export interface NumberedQuestion {
  number: number
  question: Question
}

/** Filter by difficulty, then sort by difficulty (stable: same difficulty keeps the exam order). */
export function filterAndSort(questions: NumberedQuestion[], filter: DifficultyFilterValue, sort: DifficultySort): NumberedQuestion[] {
  const filtered = filter === "all" ? questions : questions.filter(({ question }) => question.difficulty.toLowerCase() === filter)
  if (sort === "original") return filtered
  return [...filtered].sort((a, b) => {
    const delta = (DIFFICULTY_RANK[a.question.difficulty] ?? 0) - (DIFFICULTY_RANK[b.question.difficulty] ?? 0)
    return sort === "asc" ? delta : -delta
  })
}
