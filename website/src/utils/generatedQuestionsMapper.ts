import type { Exam, Question } from "../types";
import type { GeneratedQuestionResponse } from "../types/dtos/generate-questions.dto";

const difficultyToScore = (d: GeneratedQuestionResponse["difficulty"]): number => {
  switch (d) {
    case "easy":
      return 0.35;
    case "medium":
      return 0.55;
    case "hard":
      return 0.85;
    default:
      return 0.5;
  }
};

const difficultyToBloom = (d: GeneratedQuestionResponse["difficulty"]): number => {
  switch (d) {
    case "easy":
      return 1;
    case "medium":
      return 2;
    case "hard":
      return 4;
    default:
      return 2;
  }
};

/** Parse "Chương 1: ..." or first integer in label; default 1. */
export function parseChapterNoFromLabel(chapterLabel: string): number {
  const m = chapterLabel.match(/Chương\s*(\d+)/i);
  if (m) return parseInt(m[1], 10);
  const any = chapterLabel.match(/(\d+)/);
  return any ? parseInt(any[1], 10) : 1;
}

export function mapGeneratedToQuestions(
  generated: GeneratedQuestionResponse[],
): Question[] {
  return generated.map((g, i) => ({
    id: `q-${i + 1}`,
    stem: g.question,
    choices: [...g.options],
    answer: g.correctOptions[0] ?? "",
    explanation: g.answer,
    difficulty_score: difficultyToScore(g.difficulty),
    bloom_level: difficultyToBloom(g.difficulty),
  }));
}

export function buildExamFromGenerated(
  generated: GeneratedQuestionResponse[],
  meta: {
    subject: string;
    chapters: string[];
    chapterNo: number;
  },
): Exam {
  const questions = mapGeneratedToQuestions(generated);
  return {
    id: `gen-${Date.now()}`,
    title: `${meta.subject} — Chương ${meta.chapterNo}`,
    subject: meta.subject,
    chapters: meta.chapters,
    questionCount: questions.length,
    status: "ready",
    createdAt: new Date().toISOString(),
    questions,
  };
}
