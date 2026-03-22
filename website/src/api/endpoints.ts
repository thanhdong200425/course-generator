export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    ME: '/auth/me',
  },
  EXAMS: {
    BASE: '/exams',
    BY_ID: (id: string) => `/exams/${id}`,
    GENERATE: '/exams/generate',
  },
  SUBJECTS: {
    BASE: '/subjects',
  },
  CHAPTERS: {
    BY_SUBJECT: (subjectId: string) => `/chapters?subject_id=${subjectId}`,
  },
};
