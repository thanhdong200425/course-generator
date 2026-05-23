export interface MockExam {
  id: number;
  title: string;
  subject: string;
  thumbColor: string;
  questions: number;
  assigned: number;
  status: "published";
}

export interface MockStudent {
  id: number;
  name: string;
  correct: number;
  total: number;
  pct: number;
  timeSecs: number;
  submittedAt: string;
  answers: Record<number, boolean>;
}

const STUDENT_NAMES = [
  "Nguyễn Thị Mai", "Trần Văn Hùng", "Lê Minh Châu", "Phạm Thu Hà", "Đỗ Anh Tuấn",
  "Sarah Kim", "Marcus Chen", "Aisha Okonkwo", "David Park", "Emma Wilson",
  "Carlos Rodriguez", "Yuki Tanaka", "Priya Sharma", "Lucas Martin", "Fatima Hassan",
  "Alex Johnson", "Mei Lin", "Omar Khalil", "Sophie Dubois", "James Walker",
  "Maria Santos", "Kwame Asante", "Nadia Petrov", "Ben Cooper", "Zara Ahmed",
  "Tom Bradley", "Lin Wei", "Amara Diallo", "Sam Rivera", "Chloe Martin",
  "Kenji Yamamoto", "Isla Campbell",
];

const Q_ACCURACY: Record<number, number[]> = {
  1: [.92,.88,.75,.84,.48,.56,.79,.91,.65,.83,.72,.88,.62,.94,.71,.58,.86,.74,.89,.77,.53,.81,.66,.79],
  2: [.88,.91,.62,.77,.85,.54,.71,.88,.65,.79,.83,.56,.94,.67,.72,.88,.61,.83],
  3: [.85,.78,.91,.62,.74,.55,.88,.79,.66,.82,.73,.86,.68,.91,.74,.89],
  4: [.82,.75,.91,.68,.79,.55,.88,.74,.83,.62,.91,.68,.75,.82],
};

function makeStudents(examId: number, totalQ: number, count: number): MockStudent[] {
  return STUDENT_NAMES.slice(0, count).map((name, si) => {
    const qAcc = Q_ACCURACY[examId] ?? Array.from({ length: totalQ }, (_, i) => 0.65 + 0.2 * Math.sin(i));
    const bias = 0.55 + 0.35 * Math.abs(Math.sin(si * 1.618));
    const answers: Record<number, boolean> = {};
    let correct = 0;
    for (let qi = 0; qi < totalQ; qi++) {
      const ok = Math.abs(Math.sin(si * 7.3 + qi * 2.1)) < (qAcc[qi] ?? 0.7) * bias;
      answers[qi] = ok;
      if (ok) correct++;
    }
    const pct = Math.round((correct / totalQ) * 100);
    const secs = (14 + Math.round(26 * Math.abs(Math.cos(si * 2.4)))) * 60 + Math.round(59 * Math.abs(Math.sin(si * 3.7)));
    const submittedAt = si < 4 ? `${si + 1}h ago` : si < 10 ? `${si - 2}h ago` : `${Math.floor(si / 5) + 1}d ago`;
    return { id: si + 1, name, correct, total: totalQ, pct, timeSecs: secs, submittedAt, answers };
  });
}

const STUDENTS_CACHE: Record<number, MockStudent[]> = {
  1: makeStudents(1, 24, 28),
  2: makeStudents(2, 18, 24),
  3: makeStudents(3, 16, 20),
  4: makeStudents(4, 14, 14),
};

export const MOCK_EXAMS: MockExam[] = [
  { id: 1, title: "Chapter 5: Quantum Mechanics Principles", subject: "Physics · Grade 12", thumbColor: "#6366f1", questions: 24, assigned: 32, status: "published" },
  { id: 2, title: "Derivatives & Integrals — Mid-term Review", subject: "Mathematics · Grade 11", thumbColor: "#0056D2", questions: 18, assigned: 28, status: "published" },
  { id: 3, title: "World War II: Causes and Consequences", subject: "History · Grade 10", thumbColor: "#059669", questions: 16, assigned: 24, status: "published" },
  { id: 4, title: "Cell Biology: Mitosis & Meiosis", subject: "Biology · Grade 11", thumbColor: "#d97706", questions: 14, assigned: 16, status: "published" },
];

export function getStudents(exam: MockExam): MockStudent[] {
  return STUDENTS_CACHE[exam.id] ?? makeStudents(exam.id, exam.questions, Math.min(32, exam.assigned));
}

export function getQAccuracy(examId: number): number[] {
  return Q_ACCURACY[examId] ?? [];
}

export function avgScore(students: MockStudent[]): number {
  if (!students.length) return 0;
  return Math.round(students.reduce((a, s) => a + s.pct, 0) / students.length);
}

export function fmtTime(secs: number): string {
  return `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
}

export function scoreColor(pct: number): string {
  if (pct >= 80) return "#16a34a";
  if (pct >= 60) return "#0056D2";
  if (pct >= 40) return "#f59e0b";
  return "#ef4444";
}

export function scoreBg(pct: number): string {
  if (pct >= 80) return "#f0fdf4";
  if (pct >= 60) return "#eff6ff";
  if (pct >= 40) return "#fffbeb";
  return "#fef2f2";
}

export function scoreBorder(pct: number): string {
  if (pct >= 80) return "#bbf7d0";
  if (pct >= 60) return "#bfdbfe";
  if (pct >= 40) return "#fde68a";
  return "#fecaca";
}
