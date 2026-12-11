export type ExamStatus = "OPEN" | "CLOSED" | "SCHEDULED";

export interface ExamLobbyData {
  code: string;
  status: ExamStatus;
  title: string;
  subject: string;
  grade: string;
  questionCount: number;
  timeLimitMinutes: number;
  id?: string;
}
