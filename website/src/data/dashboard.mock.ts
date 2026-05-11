export type ExamStatus = 'published' | 'draft' | 'generating';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type QuestionType = 'MCQ' | 'True/False' | 'Short Answer';

export interface MockExam {
  id: string;
  title: string;
  subject: string;
  questions: number;
  difficulty: { easy: number; medium: number; hard: number };
  assigned: number;
  status: ExamStatus;
  updated: string;
  thumbColor: string;
}

export interface MockQuestion {
  id: number;
  type: QuestionType;
  difficulty: DifficultyLevel;
  topic: string;
  text: string;
  choices?: { text: string; correct: boolean }[];
  answer?: string;
  source?: string;
}

export interface StatItem {
  label: string;
  value: string;
  delta: string;
  deltaDir: 'up' | 'down' | 'flat';
  sparkline: number[];
}

export interface ActivityPoint {
  label: string;
  value: number;
}

export interface SubjectItem {
  name: string;
  count: number;
  color: string;
}

export const MOCK_EXAMS: MockExam[] = [
  { id: '1', title: "Newton's Laws of Motion", subject: 'Physics', questions: 24, difficulty: { easy: 8, medium: 12, hard: 4 }, assigned: 32, status: 'published', updated: '2h ago', thumbColor: '#7C3AED' },
  { id: '2', title: 'Cellular Respiration', subject: 'Biology', questions: 18, difficulty: { easy: 6, medium: 8, hard: 4 }, assigned: 28, status: 'published', updated: '5h ago', thumbColor: '#F59E0B' },
  { id: '3', title: 'Linear Algebra Basics', subject: 'Mathematics', questions: 30, difficulty: { easy: 10, medium: 14, hard: 6 }, assigned: 0, status: 'draft', updated: 'Yesterday', thumbColor: '#0485F7' },
  { id: '4', title: 'Organic Chemistry I', subject: 'Chemistry', questions: 22, difficulty: { easy: 4, medium: 12, hard: 6 }, assigned: 0, status: 'generating', updated: 'Just now', thumbColor: '#00BC7D' },
  { id: '5', title: 'WWII Major Events', subject: 'History', questions: 16, difficulty: { easy: 8, medium: 6, hard: 2 }, assigned: 24, status: 'published', updated: '2 days ago', thumbColor: '#EF4444' },
  { id: '6', title: "Shakespeare's Hamlet", subject: 'Literature', questions: 14, difficulty: { easy: 5, medium: 7, hard: 2 }, assigned: 16, status: 'published', updated: '3 days ago', thumbColor: '#06B6D4' },
];

export const MOCK_QUESTIONS: Record<string, MockQuestion[]> = {
  '1': [
    { id: 1, type: 'MCQ', difficulty: 'easy', topic: "Newton's First Law", text: 'An object at rest will remain at rest unless acted upon by what?', choices: [{ text: 'An external unbalanced force', correct: true }, { text: 'Gravity', correct: false }, { text: 'Friction only', correct: false }, { text: 'Air resistance', correct: false }], source: 'Ch. 4, p. 82' },
    { id: 2, type: 'True/False', difficulty: 'easy', topic: 'Inertia', text: 'Heavier objects always have more inertia than lighter objects.', answer: 'True', source: 'Ch. 4, p. 85' },
    { id: 3, type: 'MCQ', difficulty: 'medium', topic: "Newton's Second Law", text: 'If a net force of 20 N is applied to a 4 kg object, what is its acceleration?', choices: [{ text: '2 m/s²', correct: false }, { text: '4 m/s²', correct: false }, { text: '5 m/s²', correct: true }, { text: '80 m/s²', correct: false }], source: 'Ch. 4, p. 91' },
    { id: 4, type: 'Short Answer', difficulty: 'medium', topic: 'Action-Reaction', text: "State Newton's Third Law of Motion in your own words.", answer: 'For every action, there is an equal and opposite reaction.', source: 'Ch. 4, p. 98' },
    { id: 5, type: 'MCQ', difficulty: 'hard', topic: 'Free-body Diagrams', text: 'A 10 kg block sits on a 30° incline. What is the component of gravitational force parallel to the incline?', choices: [{ text: '49 N', correct: true }, { text: '85 N', correct: false }, { text: '98 N', correct: false }, { text: '10 N', correct: false }], source: 'Ch. 4, p. 104' },
    { id: 6, type: 'True/False', difficulty: 'hard', topic: 'Friction', text: 'Static friction is always greater than or equal to kinetic friction for the same surfaces.', answer: 'True', source: 'Ch. 4, p. 109' },
  ],
  '2': [
    { id: 1, type: 'MCQ', difficulty: 'easy', topic: 'Glycolysis', text: 'In which part of the cell does glycolysis take place?', choices: [{ text: 'Cytoplasm', correct: true }, { text: 'Mitochondrial matrix', correct: false }, { text: 'Nucleus', correct: false }, { text: 'Endoplasmic reticulum', correct: false }], source: 'Ch. 9, p. 162' },
    { id: 2, type: 'True/False', difficulty: 'easy', topic: 'ATP', text: 'ATP is the primary energy currency of the cell.', answer: 'True', source: 'Ch. 9, p. 158' },
    { id: 3, type: 'Short Answer', difficulty: 'medium', topic: 'Krebs Cycle', text: 'Name the three-carbon molecule that enters the Krebs cycle after pyruvate processing.', answer: 'Acetyl-CoA', source: 'Ch. 9, p. 170' },
  ],
  '5': [
    { id: 1, type: 'MCQ', difficulty: 'easy', topic: 'Beginning', text: 'In what year did World War II begin in Europe?', choices: [{ text: '1937', correct: false }, { text: '1939', correct: true }, { text: '1941', correct: false }, { text: '1945', correct: false }], source: 'Unit 5, p. 41' },
    { id: 2, type: 'True/False', difficulty: 'medium', topic: 'Pacific Theater', text: 'The attack on Pearl Harbor took place on December 7, 1941.', answer: 'True', source: 'Unit 5, p. 58' },
  ],
};

export const MOCK_STATS: StatItem[] = [
  { label: 'Total exams', value: '248', delta: '+12 this week', deltaDir: 'up', sparkline: [12, 14, 13, 16, 18, 17, 22, 24] },
  { label: 'Questions generated', value: '3,842', delta: '+8.2%', deltaDir: 'up', sparkline: [40, 52, 48, 60, 58, 72, 80, 88] },
  { label: 'Avg. score', value: '78%', delta: '+2.4 pts', deltaDir: 'up', sparkline: [70, 72, 71, 73, 75, 76, 77, 78] },
  { label: 'Active students', value: '412', delta: '−3', deltaDir: 'down', sparkline: [420, 418, 422, 415, 419, 415, 414, 412] },
];

export const MOCK_ACTIVITY: Record<'7d' | '30d' | '90d', ActivityPoint[]> = {
  '7d': [
    { label: 'Mon', value: 4 }, { label: 'Tue', value: 7 }, { label: 'Wed', value: 5 },
    { label: 'Thu', value: 9 }, { label: 'Fri', value: 12 }, { label: 'Sat', value: 3 }, { label: 'Sun', value: 6 },
  ],
  '30d': Array.from({ length: 30 }, (_, i) => ({
    label: `${i + 1}`,
    value: Math.round(4 + 8 * Math.sin(i / 4) + i * 0.2 + 2),
  })),
  '90d': Array.from({ length: 90 }, (_, i) => ({
    label: `${i + 1}`,
    value: Math.round(8 + 10 * Math.sin(i / 8) + i * 0.1 + 3),
  })),
};

export const MOCK_SUBJECTS: SubjectItem[] = [
  { name: 'Mathematics', count: 64, color: '#0485F7' },
  { name: 'Physics', count: 48, color: '#7C3AED' },
  { name: 'Chemistry', count: 36, color: '#00BC7D' },
  { name: 'Biology', count: 32, color: '#F59E0B' },
  { name: 'History', count: 24, color: '#EF4444' },
  { name: 'Literature', count: 16, color: '#06B6D4' },
];

export function getDefaultQuestions(exam: MockExam): MockQuestion[] {
  return Array.from({ length: Math.min(8, exam.questions) }, (_, i) => ({
    id: i + 1,
    type: (['MCQ', 'True/False', 'Short Answer'] as QuestionType[])[i % 3],
    difficulty: (i < 3 ? 'easy' : i < 6 ? 'medium' : 'hard') as DifficultyLevel,
    topic: `Topic ${i + 1}`,
    text: `Sample question ${i + 1} about ${exam.subject.toLowerCase()}. This is placeholder content.`,
    choices: i % 3 === 0 ? [
      { text: 'Option A', correct: true }, { text: 'Option B', correct: false },
      { text: 'Option C', correct: false }, { text: 'Option D', correct: false },
    ] : undefined,
    answer: i % 3 === 1 ? 'True' : i % 3 === 2 ? 'Sample answer text' : undefined,
    source: `Reference ${i + 1}`,
  }));
}
