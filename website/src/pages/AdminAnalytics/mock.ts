export interface DAUDataPoint {
  date: Date;
  value: number;
}

export function buildDAUData(): DAUDataPoint[] {
  const today = new Date(2026, 5, 4);
  return Array.from({ length: 90 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (89 - i));
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const base = 118 + 36 * Math.sin(i * 0.16) + 19 * Math.sin(i * 0.43 + 1.1);
    const trend = i * 0.58;
    const dip = isWeekend ? -26 : 0;
    const val = i === 89 ? 183 : Math.max(24, Math.round(base + trend + dip));
    return { date: d, value: val };
  });
}

export const ALL_DAU = buildDAUData();

export const PLATFORM_METRICS = {
  totalUsers: 1247,
  teachers: 342,
  students: 905,
  dau: 183,
};

export const EXAM_STATS = {
  today: 47,
  thisWeek: 218,
  thisMonth: 863,
};
