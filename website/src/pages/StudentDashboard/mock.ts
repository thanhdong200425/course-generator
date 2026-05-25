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
