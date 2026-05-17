export type ExamStatus = "OPEN" | "CLOSED" | "SCHEDULED";

export interface ExamLobbyData {
  code: string;
  status: ExamStatus;
  title: string;
  subject: string;
  grade: string;
  questionCount: number;
  timeLimitMinutes: number;
}

export const MOCK_EXAMS: Record<string, ExamLobbyData> = {
  "MATH-4821": {
    code: "MATH-4821",
    status: "OPEN",
    title: "Chapter 5: Quantum Mechanics Principles",
    subject: "Physics",
    grade: "Grade 12",
    questionCount: 20,
    timeLimitMinutes: 45,
  },
  "PHYS-3310": {
    code: "PHYS-3310",
    status: "OPEN",
    title: "Chapter 3: Thermodynamics & Heat Transfer",
    subject: "Physics",
    grade: "Grade 11",
    questionCount: 15,
    timeLimitMinutes: 30,
  },
  "CHEM-7720": {
    code: "CHEM-7720",
    status: "OPEN",
    title: "Organic Chemistry: Functional Groups",
    subject: "Chemistry",
    grade: "Grade 12",
    questionCount: 25,
    timeLimitMinutes: 60,
  },
};

export function getMockExam(code: string): ExamLobbyData {
  const normalized = code.toUpperCase();
  return (
    MOCK_EXAMS[normalized] ?? {
      code: normalized,
      status: "OPEN",
      title: "Mid-term Examination",
      subject: "General",
      grade: "Grade 10",
      questionCount: 20,
      timeLimitMinutes: 45,
    }
  );
}
