/* ─── Chart data ─── */
export const CHART_DATA: Record<string, { date: string; score: number }[]> = {
  '7d': [
    { date: 'Mon', score: 7.2 }, { date: 'Tue', score: 6.8 },
    { date: 'Wed', score: 7.5 }, { date: 'Thu', score: 8.1 },
    { date: 'Fri', score: 7.9 }, { date: 'Sat', score: 8.5 },
    { date: 'Today', score: 8.8 },
  ],
  '30d': [
    { date: 'Apr 26', score: 6.5 }, { date: 'Apr 28', score: 7.0 },
    { date: 'May 1', score: 6.8 }, { date: 'May 3', score: 7.2 },
    { date: 'May 6', score: 7.6 }, { date: 'May 9', score: 7.1 },
    { date: 'May 12', score: 7.8 }, { date: 'May 15', score: 8.2 },
    { date: 'May 17', score: 7.9 }, { date: 'May 19', score: 8.6 },
    { date: 'May 21', score: 8.4 }, { date: 'May 23', score: 8.9 },
    { date: 'Today', score: 9.1 },
  ],
  '3m': [
    { date: 'Mar 1', score: 5.8 }, { date: 'Mar 8', score: 6.2 },
    { date: 'Mar 15', score: 6.0 }, { date: 'Mar 22', score: 6.7 },
    { date: 'Apr 1', score: 6.5 }, { date: 'Apr 8', score: 7.1 },
    { date: 'Apr 15', score: 7.4 }, { date: 'Apr 22', score: 7.8 },
    { date: 'May 1', score: 7.6 }, { date: 'May 8', score: 8.2 },
    { date: 'May 15', score: 8.5 }, { date: 'Today', score: 9.1 },
  ],
  'All': [
    { date: 'Jan 5', score: 5.1 }, { date: 'Jan 20', score: 5.5 },
    { date: 'Feb 3', score: 5.8 }, { date: 'Feb 18', score: 6.2 },
    { date: 'Mar 1', score: 6.0 }, { date: 'Mar 15', score: 6.7 },
    { date: 'Apr 1', score: 7.1 }, { date: 'Apr 15', score: 7.4 },
    { date: 'May 1', score: 7.8 }, { date: 'May 15', score: 8.5 },
    { date: 'Today', score: 9.1 },
  ],
};

/* ─── Analytics test comparison data ─── */
export interface Attempt {
  n: number;
  date: string;
  score: number;
  time: number;
  accuracy: number;
}

export interface TestEntry {
  id: string;
  name: string;
  attempts: Attempt[];
}

export const TESTS: TestEntry[] = [
  {
    id: 't1', name: 'Chapter 3 Quiz',
    attempts: [
      { n: 1, date: 'Mar 15', score: 6.2, time: 18, accuracy: 6.5 },
      { n: 2, date: 'Apr 2',  score: 7.4, time: 15, accuracy: 7.7 },
      { n: 3, date: 'May 10', score: 8.8, time: 12, accuracy: 9.1 },
    ],
  },
  {
    id: 't2', name: 'Midterm Review',
    attempts: [
      { n: 1, date: 'Apr 8',  score: 7.1, time: 32, accuracy: 7.4 },
      { n: 2, date: 'May 20', score: 8.5, time: 28, accuracy: 8.8 },
    ],
  },
  {
    id: 't3', name: 'Unit 5 Final',
    attempts: [
      { n: 1, date: 'May 22', score: 7.9, time: 45, accuracy: 8.2 },
    ],
  },
];

/* ─── My Tests list ─── */
export type TestStatus = 'completed' | 'in-progress';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface MyTest {
  id: string;
  title: string;
  subject: string;
  status: TestStatus;
  dueDate: string;
  questions: number;
  timeLimit: number;
  attempts: number;
  bestScore: number | null;
  difficulty: Difficulty;
  assignedBy: string;
}

export const MY_TESTS_DATA: MyTest[] = [
  { id: 'm1', title: 'Chapter 3 Quiz',      subject: 'Biology',   status: 'completed',   dueDate: 'May 10', questions: 20, timeLimit: 30, attempts: 3, bestScore: 8.8, difficulty: 'Medium', assignedBy: 'Dr. Martinez' },
  { id: 'm2', title: 'Midterm Review',       subject: 'Biology',   status: 'completed',   dueDate: 'May 20', questions: 40, timeLimit: 60, attempts: 2, bestScore: 8.5, difficulty: 'Hard',   assignedBy: 'Dr. Martinez' },
  { id: 'm3', title: 'Unit 5 Final',         subject: 'Biology',   status: 'completed',   dueDate: 'May 22', questions: 35, timeLimit: 45, attempts: 1, bestScore: 7.9, difficulty: 'Hard',   assignedBy: 'Dr. Martinez' },
  { id: 'm4', title: 'Algebra Fundamentals', subject: 'Math',      status: 'completed',   dueDate: 'Apr 15', questions: 25, timeLimit: 40, attempts: 2, bestScore: 9.2, difficulty: 'Easy',   assignedBy: 'Prof. Williams' },
  { id: 'm5', title: 'Calculus Intro',       subject: 'Math',      status: 'in-progress', dueDate: 'Jun 1',  questions: 30, timeLimit: 50, attempts: 1, bestScore: 6.4, difficulty: 'Hard',   assignedBy: 'Prof. Williams' },
  { id: 'm6', title: 'Civil War Essay',      subject: 'History',   status: 'completed',   dueDate: 'May 5',  questions: 15, timeLimit: 25, attempts: 1, bestScore: 7.5, difficulty: 'Medium', assignedBy: 'Ms. Johnson' },
  { id: 'm7', title: 'WWI Origins',          subject: 'History',   status: 'in-progress', dueDate: 'May 28', questions: 20, timeLimit: 30, attempts: 0, bestScore: null, difficulty: 'Medium', assignedBy: 'Ms. Johnson' },
  { id: 'm8', title: 'Periodic Table',       subject: 'Chemistry', status: 'completed',   dueDate: 'Apr 28', questions: 30, timeLimit: 45, attempts: 2, bestScore: 8.1, difficulty: 'Medium', assignedBy: 'Dr. Park' },
];

export const SUBJECT_COLORS: Record<string, { bg: string; color: string; dot: string }> = {
  'Biology':   { bg: 'rgba(0,188,125,0.10)',  color: '#00BC7D', dot: '#00BC7D' },
  'Math':      { bg: 'rgba(4,133,247,0.10)',  color: '#0485F7', dot: '#0485F7' },
  'History':   { bg: 'rgba(139,92,246,0.10)', color: '#8B5CF6', dot: '#8B5CF6' },
  'Chemistry': { bg: 'rgba(245,158,11,0.10)', color: '#F59E0B', dot: '#F59E0B' },
};

export const TEACHER_FEEDBACK: Record<string, string> = {
  'm1': "Strong improvement across all three attempts — your understanding of cellular processes has clearly developed. Before the final, review metabolic pathways; questions on the Krebs cycle and ATP synthesis showed room for improvement.",
  'm2': "Good work on your second attempt. The improvement is clear. Pay closer attention to the sections on protein synthesis and cell division in preparation for the final exam.",
  'm3': "Solid first attempt on a challenging test. Don't be discouraged — this is difficult material. Focus on the mechanisms of cell signaling for next time.",
  'm4': "Excellent work! Your grasp of algebra fundamentals is strong. You're well-prepared to advance to more complex topics.",
  'm5': "You've made a start, but there's room to grow. Review the foundational concepts of limits and derivatives — these will be critical going forward.",
  'm6': "Good effort. Your knowledge of key events is evident, but work on connecting causes and effects more explicitly in your reasoning.",
  'm7': "Keep working through the material — you're making progress. Come to office hours if you need guidance on the short-answer section.",
  'm8': "Nice work! Your grasp of periodic trends is solid. Review ionic bonding before moving to the next unit.",
};

/* ─── Question bank ─── */
type QuestionTuple = [string, string, string]; // [question, wrong, correct]

const QUESTION_BANK: Record<string, QuestionTuple[]> = {
  Biology: [
    ['What organelle produces ATP?', 'Ribosome', 'Mitochondria'],
    ['What converts light energy to chemical energy?', 'Respiration', 'Photosynthesis'],
    ['What is the monomer of proteins?', 'Nucleotide', 'Amino acid'],
    ['Where is DNA stored in eukaryotic cells?', 'Cytoplasm', 'Nucleus'],
    ['What do ribosomes synthesize?', 'Lipids', 'Proteins'],
    ['Which molecule transports oxygen in blood?', 'Insulin', 'Hemoglobin'],
    ['What organelle breaks down cellular waste?', 'Golgi body', 'Lysosome'],
    ['In which phase do chromosomes align at the equator?', 'Prophase', 'Metaphase'],
    ['What is water movement across a semipermeable membrane called?', 'Active transport', 'Osmosis'],
    ['Which base pairs with adenine in DNA?', 'Cytosine', 'Thymine'],
    ['What is the end product of glycolysis?', 'Acetyl-CoA', 'Pyruvate'],
    ['What bonds hold the DNA double helix together?', 'Covalent bonds', 'Hydrogen bonds'],
    ['What moves solutes against their concentration gradient?', 'Passive transport', 'Active transport'],
    ['Which cycle produces NADH and FADH₂?', 'Calvin cycle', 'Krebs cycle'],
    ['How many chromosomes do human somatic cells have?', '23', '46'],
    ['What structure regulates what enters and exits a cell?', 'Cell wall', 'Cell membrane'],
    ['Which enzyme unwinds DNA during replication?', 'Ligase', 'Helicase'],
    ['What is programmed cell death called?', 'Necrosis', 'Apoptosis'],
    ['What molecule is the universal energy currency?', 'NADH', 'ATP'],
    ['Which stage of respiration yields the most ATP?', 'Glycolysis', 'Oxidative phosphorylation'],
  ],
  Math: [
    ['What is the derivative of x²?', 'x', '2x'],
    ['What is the integral of 1/x?', 'x² / 2', 'ln|x| + C'],
    ['What does sin(90°) equal?', '0', '1'],
    ['What is the slope-intercept form of a line?', 'ax + by = c', 'y = mx + b'],
    ['What does the Pythagorean theorem relate?', 'Area of a triangle', 'Sides of a right triangle'],
    ['What is lim(sin x / x) as x → 0?', '0', '1'],
    ['What is the derivative of eˣ?', 'xeˣ⁻¹', 'eˣ'],
    ['What is log₁₀(1000)?', '2', '3'],
    ['What is the area of a circle with radius r?', '2πr', 'πr²'],
    ['What does the product rule state?', "d/dx[fg] = f'g'", "d/dx[fg] = f'g + fg'"],
    ['What defines a geometric sequence?', 'Constant difference', 'Constant ratio'],
    ['What is the value of e to 3 decimal places?', '3.141', '2.718'],
    ['What does FOIL help expand?', 'Fractions', 'Binomial products'],
    ['What is the chain rule used for?', 'Sums of derivatives', 'Derivatives of composite functions'],
    ['What is det[a b; c d]?', 'ab − cd', 'ad − bc'],
    ['What is the domain of f(x) = √x?', 'All real numbers', 'x ≥ 0'],
    ['What is a vertical asymptote?', 'Where y → 0', 'Where f(x) is undefined'],
    ['What is the sum of interior angles in a triangle?', '360°', '180°'],
    ['What is a prime number?', 'Any odd number', 'Divisible only by 1 and itself'],
    ['What is ∫c dx for a constant c?', 'c / x', 'cx + C'],
  ],
  History: [
    ['In what year did World War I begin?', '1916', '1914'],
    ['Who was the first US President?', 'Thomas Jefferson', 'George Washington'],
    ['What triggered the Great Depression?', 'World War I', '1929 stock market crash'],
    ['Which empire built the Colosseum?', 'Greek Empire', 'Roman Empire'],
    ['When did the Berlin Wall fall?', '1991', '1989'],
    ['What treaty formally ended World War I?', 'Treaty of Paris', 'Treaty of Versailles'],
    ['Who primarily authored the Declaration of Independence?', 'Benjamin Franklin', 'Thomas Jefferson'],
    ['What did the Cold War mainly represent?', 'Military conflict', 'Geopolitical tension between the US and USSR'],
    ['When did World War II end?', '1944', '1945'],
    ['What was the Renaissance?', 'An industrial revolution', 'A European cultural and artistic revival'],
    ['What was the primary cause of the US Civil War?', 'Tax disputes', "Slavery and states' rights"],
    ['When did the French Revolution begin?', '1799', '1789'],
    ['Who developed the theory of natural selection?', 'Isaac Newton', 'Charles Darwin'],
    ['What did the Industrial Revolution introduce?', 'Feudal systems', 'Machine-based manufacturing'],
    ['When did World War I end?', '1917', '1918'],
    ['What is the Magna Carta?', 'A battle map', 'A charter limiting royal power'],
    ['Who first circumnavigated the globe?', 'Christopher Columbus', 'Ferdinand Magellan'],
    ['What was the Marshall Plan?', 'A WWII invasion strategy', 'US economic aid for post-war Europe'],
    ['Which empire fell in 1453?', 'Roman Empire', 'Byzantine Empire'],
    ['What was the significance of the Gutenberg press?', 'A military invention', 'It democratized access to printed information'],
  ],
  Chemistry: [
    ['What is the atomic number of carbon?', '4', '6'],
    ['What is the chemical formula for water?', 'HO', 'H₂O'],
    ['What type of bond involves electron sharing?', 'Ionic bond', 'Covalent bond'],
    ['What is the pH of pure water?', '6', '7'],
    ["What is the most abundant gas in Earth's atmosphere?", 'Oxygen', 'Nitrogen'],
    ["What is Avogadro's number?", '6.02 × 10²²', '6.02 × 10²³'],
    ['What characterizes an exothermic reaction?', 'It absorbs heat', 'It releases heat'],
    ['What is the typical valence of oxygen?', '−1', '−2'],
    ['What is the chemical symbol for gold?', 'Go', 'Au'],
    ['What does a catalyst do?', 'Gets consumed in the reaction', 'Speeds up a reaction without being consumed'],
    ['What does oxidation mean?', 'Gain of electrons', 'Loss of electrons'],
    ['What does the law of conservation of mass state?', 'Mass can be created from energy', 'Mass is neither created nor destroyed'],
    ['What is an isotope?', 'An atom of a different element', 'Same element with a different neutron count'],
    ['What does a mole measure?', 'Mass of a substance', 'Amount of substance'],
    ['What is the chemical symbol for sodium?', 'So', 'Na'],
    ['What defines a polar molecule?', 'Uniform charge distribution', 'Unequal charge distribution'],
    ['What characterizes noble gases?', 'Incomplete outer shell', 'Full outer electron shell'],
    ['What is a buffer solution?', 'A strongly acidic solution', 'A solution that resists pH changes'],
    ['What is the purpose of electrolysis?', 'Generate heat from chemicals', 'Use electricity to decompose compounds'],
    ["What does Le Chatelier's principle describe?", 'Equilibrium is always constant', 'A system shifts to counteract disturbances'],
  ],
};

/* ─── Helpers ─── */
const MONTH_NUM: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};
export function dateVal(s: string): number {
  const [m, d] = s.split(' ');
  return (MONTH_NUM[m] || 0) * 100 + parseInt(d || '0', 10);
}

const ANALYTICS_TEST_MAP: Record<string, string> = { m1: 't1', m2: 't2', m3: 't3' };

export function getAttempts(testId: string): Attempt[] {
  const analyticsId = ANALYTICS_TEST_MAP[testId];
  if (analyticsId) {
    return TESTS.find(t => t.id === analyticsId)?.attempts ?? [];
  }
  const myTest = MY_TESTS_DATA.find(t => t.id === testId);
  if (!myTest || myTest.attempts === 0 || myTest.bestScore === null) return [];
  return Array.from({ length: myTest.attempts }, (_, i) => {
    const n = i + 1;
    const spread = myTest.attempts > 1 ? 1.4 : 0;
    const score = Math.round((myTest.bestScore! - spread * (myTest.attempts - n)) * 10) / 10;
    return { n, date: myTest.dueDate, score, time: myTest.timeLimit - 3, accuracy: score };
  });
}

export interface Question {
  n: number;
  text: string;
  studentAnswer: string;
  correctAnswer: string;
  correct: boolean;
}

export function getQuestions(subject: string, count: number, score: number): Question[] {
  const bank = QUESTION_BANK[subject] ?? QUESTION_BANK['Biology'];
  const n = Math.min(count, bank.length);
  const ratio = score / 10;
  return bank.slice(0, n).map((q, i) => {
    const hash = (((i * 2654435761) + Math.round(score * 100)) >>> 0) % 1000;
    const correct = (hash / 1000) < ratio;
    return {
      n: i + 1,
      text: q[0],
      studentAnswer: correct ? q[2] : q[1],
      correctAnswer: q[2],
      correct,
    };
  });
}

export function scoreColor(s: number): string {
  if (s >= 8.5) return '#00BC7D';
  if (s >= 7.0) return '#0485F7';
  if (s >= 5.5) return '#F59E0B';
  return '#EF4444';
}
