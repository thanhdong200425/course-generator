export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/register",
    ME: "/auth/me",
    PASSWORD: "/auth/password",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
  },
  ADMIN: {
    AUTH: {
      LOGIN: "/admin/auth/login",
      ME: "/admin/auth/me",
      PROFILE: "/admin/auth/profile",
      PASSWORD: "/admin/auth/password",
    },
    USERS: {
      BASE: "/admin/users",
      SUSPEND: (id: string) => `/admin/users/${id}/suspend`,
      ACTIVATE: (id: string) => `/admin/users/${id}/activate`,
      DELETE: (id: string) => `/admin/users/${id}`,
      SEND_RESET_LINK: (id: string) => `/admin/users/${id}/send-reset-link`,
    },
    ANALYTICS: {
      OVERVIEW: "/admin/analytics/overview",
      DAU_CHART: "/admin/analytics/dau-chart",
    },
    HEALTH: "/admin/health",
    CREDITS: {
      TEACHERS: "/admin/credits/teachers",
      TEACHER_LOGS: (id: string) => `/admin/credits/teachers/${id}/logs`,
      UPDATE_QUOTA: (id: string) => `/admin/credits/teachers/${id}/quota`,
      SETTINGS: "/admin/credits/settings",
    },
  },
  EXAMS: {
    BASE: "/exams",
    BY_ID: (id: string) => `/exams/${id}`,
    GENERATE: "/exams/generate",
  },
  QUESTIONS: {
    BASE: "/questions",
    BY_ID: (id: string) => `/questions/${id}`,
  },
  EXAM_QUESTIONS: {
    BASE: "/exam-questions",
    BY_ID: (id: string) => `/exam-questions/${id}`,
    REORDER: "/exam-questions/reorder",
  },
  /** @see ExamGenerationController */
  EXAM_GENERATION: {
    GENERATE_QUESTIONS: "/generate-questions",
    JOB_STATUS: (jobId: string) => `/generate-questions/jobs/${jobId}`,
  },
  /** @see SlideGenerationController */
  SLIDE_GENERATION: {
    GENERATE_SLIDES: "/generate-slides",
    JOB_STATUS: (jobId: string) => `/generate-slides/jobs/${jobId}`,
  },
  /** @see SlidesController */
  SLIDE_DECKS: {
    BASE: "/slide-decks",
    SAVE: "/slide-decks/save",
    BY_ID: (id: string) => `/slide-decks/${id}`,
  },
  SUBJECTS: {
    BASE: "/subjects",
  },
  CHAPTERS: {
    BY_SUBJECT: (subjectId: string) => `/chapters?subject_id=${subjectId}`,
  },
  USERS: {
    BY_ID: (id: string) => `/users/${id}`,
  },
  EXAM_SESSIONS: {
    BASE: "/exam-sessions",
    GENERATE_CODE: "/exam-sessions/generate-code",
    BY_ID: (id: string) => `/exam-sessions/${id}`,
    JOIN: (code: string) => `/exam-sessions/join/${code}`,
    BY_CODE: (code: string) => `/exam-sessions/code/${code}`,
    BY_EXAM: (examId: string) => `/exam-sessions/by-exam/${examId}`,
    CLOSE: (id: string) => `/exam-sessions/${id}/close`,
    START: (id: string) => `/exam-sessions/${id}/start`,
    SUBMIT: (id: string) => `/exam-sessions/${id}/submit`,
    ANALYTICS_OVERVIEW: "/exam-sessions/analytics/overview",
    ANALYTICS_DASHBOARD: "/exam-sessions/analytics/dashboard",
    ANALYTICS_BY_SESSION: (id: string) => `/exam-sessions/${id}/analytics`,
  },
  STUDENT_ANALYTICS: {
    METRICS: "/student/analytics/metrics",
    SCORE_HISTORY: "/student/analytics/score-history",
    TEST_COMPARISON: "/student/analytics/test-comparison",
    MY_TESTS: "/student/analytics/my-tests",
    MY_TEST_RESULTS: (sessionId: string) =>
      `/student/analytics/my-tests/${sessionId}/results`,
  },
  TEACHER: {
    ACTIVITY_FEED: "/teacher/activity-feed",
    CREDITS_SUMMARY: "/teacher/credits/summary",
  },
  PDF_MANIPULATION: {
    LIST: "/pdf-upload",
    QUOTA: "/pdf-upload/quota",
    UPLOAD: () => "/pdf-upload",
    STATUS: (id: string) => `/pdf-upload/${id}/status`,
    PROCESS_TEXT: (id: string) => `/pdf-upload/${id}/process-text`,
    TEXT: (id: string) => `/pdf-upload/${id}/text`,
    DELETE: (id: string) => `/pdf-upload/${id}`,
  },
};
