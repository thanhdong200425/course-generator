import type { ExamStatus } from '../models/exam.model';

export type TeacherDashboardDeltaDir = 'up' | 'down' | 'flat';

export interface TeacherDashboardHero {
  pendingReviewCount: number;
  activeStudentCount: number;
}

export interface TeacherDashboardStat {
  label: string;
  value: string;
  delta: string;
  deltaDir: TeacherDashboardDeltaDir;
  sparkline: number[];
}

export interface TeacherDashboardActivityPoint {
  label: string;
  value: number;
}

export interface TeacherDashboardSubject {
  name: string;
  count: number;
  color: string;
}

export interface TeacherDashboardRecentExam {
  id: string;
  title: string;
  subject: string;
  questions: number;
  assigned: number;
  status: ExamStatus;
  updated: string;
  thumbColor: string;
}

export interface TeacherDashboardResponse {
  teacherName: string;
  hero: TeacherDashboardHero;
  stats: TeacherDashboardStat[];
  activity: Record<'7d' | '30d' | '90d', TeacherDashboardActivityPoint[]>;
  subjects: TeacherDashboardSubject[];
  recentExams: TeacherDashboardRecentExam[];
}
