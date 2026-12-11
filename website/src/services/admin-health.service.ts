import {
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { axiosInstance } from '@/api/axios.instance';
import { API_ENDPOINTS } from '@/api/endpoints';
import type { AdminHealthResponseDto } from '@/types/dtos/admin-health.dto';
import { adminAuthService } from '@/services/admin-auth.service';

export async function getAdminHealth(): Promise<AdminHealthResponseDto> {
  const data = await axiosInstance.get(API_ENDPOINTS.ADMIN.HEALTH);
  return data as unknown as AdminHealthResponseDto;
}

export function useAdminHealthQuery(
  options?: Omit<
    UseQueryOptions<AdminHealthResponseDto, Error>,
    'queryKey' | 'queryFn'
  >,
): UseQueryResult<AdminHealthResponseDto, Error> {
  return useQuery({
    queryKey: ['admin', 'health'],
    queryFn: getAdminHealth,
    enabled: !!adminAuthService.getToken(),
    staleTime: 30_000,
    refetchInterval: 60_000,
    ...options,
  });
}
