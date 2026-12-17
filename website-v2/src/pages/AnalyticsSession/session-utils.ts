/** First letters of the first 2 words: "Nguyễn Văn An" → "NV". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

/**
 * Question numbers the teacher sees ("Câu 1" for the first question), keyed by question id.
 * Why not `orderIndex` itself: the backend is not consistent. Creating an exam saves 1, 2, 3…,
 * but a reorder or an added question saves 0, 1, 2…. The old app showed the raw value ("Câu 0").
 * So we number the questions by their place in the exam order.
 */
export function buildQuestionNumbers(items: { questionId: string; orderIndex: number }[]): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.orderIndex - b.orderIndex)
  return new Map(sorted.map((item, i) => [item.questionId, i + 1]))
}
