import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { axiosInstance } from '@/api/axios.instance';
import { API_ENDPOINTS } from '@/api/endpoints';
import type { TeacherCreditSummaryDto } from '@/types/dtos/teacher-credits.dto';
import { storage } from '@/utils/storage.utils';

function hasAuthToken(): boolean {
  return Boolean(storage.get<string>('auth_token'));
}

export async function getTeacherCreditSummary(): Promise<TeacherCreditSummaryDto> {
  const data = await axiosInstance.get(API_ENDPOINTS.TEACHER.CREDITS_SUMMARY);
  return data as unknown as TeacherCreditSummaryDto;
}

export function useTeacherCreditSummaryQuery(
  options?: Omit<
    UseQueryOptions<TeacherCreditSummaryDto, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<TeacherCreditSummaryDto, Error> {
  return useQuery({
    queryKey: ['teacher', 'credits', 'summary'],
    queryFn: getTeacherCreditSummary,
    enabled: hasAuthToken(),
    staleTime: 60_000,
    ...options,
  });
}
