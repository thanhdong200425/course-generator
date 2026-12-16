import { useMemo } from 'react';
import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { axiosInstance } from '@/api/axios.instance';
import { API_ENDPOINTS } from '@/api/endpoints';
import { useActivityPrefs } from '@/utils/useActivityPrefs';
import type {
  ActivityFeedResponse,
  ActivityFilter,
} from '@/types/models/notification.model';
import type { ActivityFeedQueryParams } from '@/types/dtos/teacher-activity.dto';
import { filterNeedsAttentionByPrefs } from '@/utils/activity-prefs.utils';
import { storage } from '@/utils/storage.utils';

function hasAuthToken(): boolean {
  return Boolean(storage.get<string>('auth_token'));
}

export async function getTeacherActivityFeed(
  params: ActivityFeedQueryParams = {},
): Promise<ActivityFeedResponse> {
  const data = await axiosInstance.get(API_ENDPOINTS.TEACHER.ACTIVITY_FEED, {
    params: {
      filter: params.filter ?? 'all',
      limit: params.limit ?? 30,
    },
  });
  return data as unknown as ActivityFeedResponse;
}

export function useTeacherActivityFeedQuery(
  filter: ActivityFilter = 'all',
  options?: Omit<
    UseQueryOptions<ActivityFeedResponse, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<ActivityFeedResponse, Error> {
  return useQuery({
    queryKey: ['teacher-activity-feed', filter],
    queryFn: () => getTeacherActivityFeed({ filter, limit: 30 }),
    enabled: hasAuthToken(),
    ...options,
  });
}

export function useNeedsAttentionCount(): number {
  const prefs = useActivityPrefs();
  const { data } = useTeacherActivityFeedQuery('all', {
    staleTime: 60_000,
  });

  return useMemo(
    () => filterNeedsAttentionByPrefs(data?.needsAttention ?? [], prefs).length,
    [data?.needsAttention, prefs],
  );
}
