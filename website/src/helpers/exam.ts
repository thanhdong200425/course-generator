import type { ExamListItem } from "../types/models/exam.model";

export const EXAM_SORT_OPTIONS = [
  { value: "updated", label: "Recently updated" },
  { value: "title", label: "Name A–Z" },
  { value: "questions", label: "Most questions" },
] as const;

export function sortExams(exams: ExamListItem[], sort: string): ExamListItem[] {
  return [...exams].sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "questions") return b.totalQuestions - a.totalQuestions;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

