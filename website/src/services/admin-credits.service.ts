import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";
import { adminAuthService } from "./admin-auth.service";
import type {
  CreditLogApiItem,
  GlobalCreditSettings,
  TeacherCreditApiItem,
} from "../types/models/credits.model";

// ── Queries ──

export async function getAdminCreditTeachers(): Promise<TeacherCreditApiItem[]> {
  return axiosInstance.get(
    API_ENDPOINTS.ADMIN.CREDITS.TEACHERS,
  ) as unknown as Promise<TeacherCreditApiItem[]>;
}

export function useAdminCreditTeachersQuery(
  options?: Omit<
    UseQueryOptions<TeacherCreditApiItem[], Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<TeacherCreditApiItem[], Error> {
  return useQuery({
    queryKey: ["admin", "credits", "teachers"],
    queryFn: getAdminCreditTeachers,
    enabled: !!adminAuthService.getToken(),
    ...options,
  });
}

export async function getTeacherCreditLogs(
  id: string,
): Promise<CreditLogApiItem[]> {
  return axiosInstance.get(
    API_ENDPOINTS.ADMIN.CREDITS.TEACHER_LOGS(id),
  ) as unknown as Promise<CreditLogApiItem[]>;
}

export function useTeacherCreditLogsQuery(
  id: string | null,
  options?: Omit<
    UseQueryOptions<CreditLogApiItem[], Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<CreditLogApiItem[], Error> {
  return useQuery({
    queryKey: ["admin", "credits", "logs", id],
    queryFn: () => getTeacherCreditLogs(id as string),
    enabled: !!adminAuthService.getToken() && !!id,
    ...options,
  });
}

export async function getCreditSettings(): Promise<GlobalCreditSettings> {
  return axiosInstance.get(
    API_ENDPOINTS.ADMIN.CREDITS.SETTINGS,
  ) as unknown as Promise<GlobalCreditSettings>;
}

export function useCreditSettingsQuery(
  options?: Omit<
    UseQueryOptions<GlobalCreditSettings, Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<GlobalCreditSettings, Error> {
  return useQuery({
    queryKey: ["admin", "credits", "settings"],
    queryFn: getCreditSettings,
    enabled: !!adminAuthService.getToken(),
    ...options,
  });
}

// ── Mutations ──

export async function updateTeacherQuota(vars: {
  id: string;
  quota: number;
}): Promise<void> {
  await axiosInstance.patch(
    API_ENDPOINTS.ADMIN.CREDITS.UPDATE_QUOTA(vars.id),
    { quota: vars.quota },
  );
}

export function useUpdateTeacherQuotaMutation(
  options?: Omit<
    UseMutationOptions<void, Error, { id: string; quota: number }>,
    "mutationFn"
  >,
): UseMutationResult<void, Error, { id: string; quota: number }> {
  return useMutation({ mutationFn: updateTeacherQuota, ...options });
}

export async function updateCreditSettings(
  patch: Partial<GlobalCreditSettings>,
): Promise<void> {
  await axiosInstance.patch(API_ENDPOINTS.ADMIN.CREDITS.SETTINGS, patch);
}

export function useUpdateCreditSettingsMutation(
  options?: Omit<
    UseMutationOptions<void, Error, Partial<GlobalCreditSettings>>,
    "mutationFn"
  >,
): UseMutationResult<void, Error, Partial<GlobalCreditSettings>> {
  return useMutation({ mutationFn: updateCreditSettings, ...options });
}
