import type { QuestionFormField } from "@/types/models/review-form.model";
import type { GeneratedQuestionResponse } from "@/types";
import type {
  DifficultyLevel,
  Exam,
  Question,
} from "@/types/models/exam.model";

const EXPORT_OPTION_LETTERS = ["A", "B", "C", "D"] as const;

const toModelDifficulty = (
  d: QuestionFormField["difficulty"],
): DifficultyLevel => (d === "Easy" ? "EASY" : d === "Hard" ? "HARD" : "MEDIUM");

/**
 * Map wizard draft questions (`QuestionFormField`) onto persisted-model
 * `Question` objects so the Review screen can reuse the Exam-model export
 * utilities (`exportExamModelToDocx` / `exportExamCardsToPdf`).
 */
export function formQuestionsToModel(
  questions: QuestionFormField[],
): Question[] {
  return questions.map((q, i) => ({
    id: `export-${i}`,
    name: q.text,
    optionA: q.options[0]?.text ?? "",
    optionB: q.options[1]?.text ?? "",
    optionC: q.options[2]?.text ?? "",
    optionD: q.options[3]?.text ?? "",
    correctAnswer: EXPORT_OPTION_LETTERS[q.correctIndex] ?? "A",
    difficulty: toModelDifficulty(q.difficulty),
    explanation: q.explanation || undefined,
    status: "DRAFT",
    createdAt: "",
    updatedAt: "",
  }));
}

/**
 * Build a transient `Exam` (model shape) from a wizard draft + a title, for
 * reuse by the Exam-model export utilities. Not persisted — ids are synthetic.
 */
export function formQuestionsToExam(
  title: string,
  questions: QuestionFormField[],
): Exam {
  const modelQuestions = formQuestionsToModel(questions);
  return {
    id: "export",
    title,
    subjectId: null,
    chapterId: null,
    totalQuestions: modelQuestions.length,
    difficultyEasy: questions.filter((q) => q.difficulty === "Easy").length,
    difficultyMedium: questions.filter((q) => q.difficulty === "Medium").length,
    difficultyHard: questions.filter((q) => q.difficulty === "Hard").length,
    createdAt: "",
    updatedAt: "",
    examItems: modelQuestions.map((question, orderIndex) => ({
      id: `item-${orderIndex}`,
      examId: "export",
      questionId: question.id,
      orderIndex,
      createdAt: "",
      question,
    })),
  };
}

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
      // Passthrough. The draft stores these form values, so the snapshot survives a refresh.
      ...(q.sourceInfo ? { sourceInfo: q.sourceInfo } : {}),
    };
  });
}
