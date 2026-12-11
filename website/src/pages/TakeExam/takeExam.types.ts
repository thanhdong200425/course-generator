export type AnswerKey = "A" | "B" | "C" | "D";

export interface TakeExamQuestion {
  id: string;
  stem: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export interface TakeExamSession {
  code: string;
  title: string;
  timeLimitSeconds: number;
  questions: TakeExamQuestion[];
}
