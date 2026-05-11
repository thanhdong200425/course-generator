import type { QuestionFormField } from "@/components/SortableOptionRow";
import type { GeneratedQuestionResponse } from "@/types";

export function toQuestionType(
  choices: string[],
): "MCQ" | "True/False" | "Short Answer" {
  if (choices.length === 0) return "Short Answer";
  if (choices.length <= 2) return "True/False";
  return "MCQ";
}

export function transformQuestions(
  raw: GeneratedQuestionResponse[],
): QuestionFormField[] {
  return raw.map((q) => {
    const correctIndex = q.options.findIndex((t) =>
      q.correctOptions.includes(t),
    );
    return {
      text: q.question,
      difficulty: (q.difficulty.charAt(0).toUpperCase() +
        q.difficulty.slice(1)) as QuestionFormField["difficulty"],
      explanation: q.answer,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      options: q.options.map((text) => ({ text })),
    };
  });
}
