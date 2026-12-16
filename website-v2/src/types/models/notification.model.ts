export type ActivityType =
  | 'EXAM_GENERATED'
  | 'EXAM_FAILED'
  | 'EXAM_REVIEW_PENDING'
  | 'SESSION_SUBMISSION'
  | 'SESSION_STARTED'
  | 'CREDIT_WARNING'
  | 'CREDIT_BLOCKED'
  | 'PDF_UPLOAD'
  | 'CREDIT_USAGE';

export type ActivityFilter = 'all' | 'exam' | 'session' | 'upload' | 'credit';

export type ActivityDateBucket = 'today' | 'yesterday' | 'earlier';

/** Scoped to a single teacher — API will filter by JWT user id. */
export interface ActivityItem {
  id: string;
  teacherId: string;
  type: ActivityType;
  title: string;
  body: string;
  occurredAt: string;
  action?: {
    label: string;
    href: string;
  };
  metadata?: {
    examId?: string;
    sessionId?: string;
    jobId?: string;
    uploadId?: string;
    creditUsed?: number;
    creditQuota?: number;
    pendingReviewCount?: number;
    inviteCode?: string;
  };
}

export interface ActivityFeedResponse {
  teacherId: string;
  needsAttention: ActivityItem[];
  items: ActivityItem[];
}

export interface ActivityGroup {
  bucket: ActivityDateBucket;
  label: string;
  items: ActivityItem[];
}

