import type {
  ActivityFeedResponse,
  ActivityItem,
  ActivityFilter,
} from '@/types/models/notification.model';

/** API response for GET /teacher/activity-feed */
export type ActivityFeedResponseDto = ActivityFeedResponse;

export type ActivityItemDto = ActivityItem;

export interface ActivityFeedQueryParams {
  filter?: ActivityFilter;
  limit?: number;
}
