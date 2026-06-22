import type { GeneratedExam, GeneratedExamQuestion } from "../types";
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

/** Parse "Chương 1: ..." or first integer in label; return the label text or just the number. */
export function parseChapterNoFromLabel(chapterLabel: string): string {
  const m = chapterLabel.match(/Chương\s*(\d+)/i);
  if (m) return m[1];
  const any = chapterLabel.match(/(\d+)/);
  return any ? any[1] : "1";
}

/** Remove labels like 'A. ', 'B: ', '1. ' from the start of a string, even with leading spaces. */
export function cleanChoiceLabel(choice: string): string {
  // Matches "  A. " or "1) " or "A:" at the start
  return choice.replace(/^\s*[A-Z1-9][.)\s:-]+\s*/i, "");
}

export function mapGeneratedToQuestions(
  generated: GeneratedQuestionResponse[],
): GeneratedExamQuestion[] {
  return generated.map((g, i) => {
    // Normalize correct option text
    const normalizedCorrect = cleanChoiceLabel(g.correctOptions[0] ?? "").trim();

    return {
      id: `q-${i + 1}`,
      stem: g.question,
      choices: g.options.map(cleanChoiceLabel),
      answer: normalizedCorrect, // Full cleaned text for compatibility with original UI
      explanation: g.answer,
      difficulty_score: difficultyToScore(g.difficulty),
      bloom_level: difficultyToBloom(g.difficulty),
    };
  });
}

export function buildExamFromGenerated(
  generated: GeneratedQuestionResponse[],
  meta: {
    subject: string;
    subjectId: string;
    chapters: string[];
    chapterId: string;
    grade: string;
    chapterNo: number;
  },
): GeneratedExam {
  const questions = mapGeneratedToQuestions(generated);
  const chapterNos = meta.chapters.map((c) => {
    const m = c.match(/Chương\s*(\d+)/i);
    return m ? m[1] : c;
  }).join(", ");
  
  const title = `${meta.subject} - Lớp ${meta.grade} - Chương ${chapterNos}`;

  return {
    id: `gen-${Date.now()}`,
    title,
    subject: meta.subject,
    subjectId: meta.subjectId,
    chapters: meta.chapters,
    chapterId: meta.chapterId,
    grade: meta.grade,
    questionCount: questions.length,
    status: "ready",
    createdAt: new Date().toISOString(),
    questions,
  };
}