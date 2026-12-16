import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { axiosInstance } from '../api/axios.instance';
import { API_ENDPOINTS } from '../api/endpoints';
import type { TeacherDashboardResponse } from '../types/dtos/teacher-dashboard.dto';

export async function getTeacherDashboard(): Promise<TeacherDashboardResponse> {
  const data = await axiosInstance.get(
    API_ENDPOINTS.EXAM_SESSIONS.ANALYTICS_DASHBOARD,
  );
  return data as unknown as TeacherDashboardResponse;
}

export function useTeacherDashboardQuery(
  options?: Omit<
    UseQueryOptions<TeacherDashboardResponse, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<TeacherDashboardResponse, Error> {
  return useQuery({
    queryKey: ['teacher-dashboard'],
    queryFn: getTeacherDashboard,
    ...options,
  });
}
