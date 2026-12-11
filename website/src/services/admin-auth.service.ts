import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { storage } from "../utils/storage.utils";
import type { AdminLoginDTO, AdminAuthResponseDTO, AdminUser } from "../types";
import type {
  AdminChangePasswordPayload,
  AdminUpdateProfilePayload,
} from "../types/dtos/admin-profile.dto";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";

export const ADMIN_ME_QUERY_KEY = ["admin", "auth", "me"] as const;

const ADMIN_USER_KEY = "admin_current_user";
const ADMIN_TOKEN_KEY = "admin_auth_token";

function persistAdminSession(
  token: string | undefined,
  admin: AdminUser | undefined,
): AdminAuthResponseDTO | null {
  if (!token || !admin) {
    return null;
  }

  storage.set(ADMIN_TOKEN_KEY, token);
  storage.set(ADMIN_USER_KEY, admin);

  return { admin, token };
}

export async function postAdminLogin(
  credentials: AdminLoginDTO,
): Promise<AdminAuthResponseDTO> {
  const response = await axiosInstance.post<
    { accessToken?: string; admin?: AdminUser },
    { accessToken?: string; admin?: AdminUser }
  >(API_ENDPOINTS.ADMIN.AUTH.LOGIN, credentials);

  const token = response.accessToken;
  const admin = response.admin;
  const session = persistAdminSession(token, admin);

  if (!session) {
    throw new Error("Invalid authentication response from server");
  }

  return session;
}

export async function getAdminMe(): Promise<AdminUser> {
  const data = await axiosInstance.get(API_ENDPOINTS.ADMIN.AUTH.ME);
  const admin = data as unknown as AdminUser;
  if (admin?.id) {
    storage.set(ADMIN_USER_KEY, admin);
  }
  return admin;
}

export function useAdminMeQuery(
  options?: Omit<UseQueryOptions<AdminUser, Error>, "queryKey" | "queryFn">,
): UseQueryResult<AdminUser, Error> {
  return useQuery({
    queryKey: ADMIN_ME_QUERY_KEY,
    queryFn: getAdminMe,
    enabled: !!adminAuthService.getToken(),
    staleTime: 60_000,
    ...options,
  });
}

export async function patchAdminProfile(
  body: AdminUpdateProfilePayload,
): Promise<AdminUser> {
  const data = await axiosInstance.patch(API_ENDPOINTS.ADMIN.AUTH.PROFILE, body);
  const admin = data as unknown as AdminUser;
  if (admin?.id) {
    storage.set(ADMIN_USER_KEY, admin);
  }
  return admin;
}

export function useAdminUpdateProfileMutation(
  options?: Omit<
    UseMutationOptions<AdminUser, Error, AdminUpdateProfilePayload>,
    "mutationFn"
  >,
): UseMutationResult<AdminUser, Error, AdminUpdateProfilePayload> {
  return useMutation({
    mutationFn: patchAdminProfile,
    ...options,
  });
}

export async function patchAdminPassword(
  body: AdminChangePasswordPayload,
): Promise<void> {
  await axiosInstance.patch(API_ENDPOINTS.ADMIN.AUTH.PASSWORD, body);
}

export function useAdminChangePasswordMutation(
  options?: Omit<
    UseMutationOptions<void, Error, AdminChangePasswordPayload>,
    "mutationFn"
  >,
): UseMutationResult<void, Error, AdminChangePasswordPayload> {
  return useMutation({
    mutationFn: patchAdminPassword,
    ...options,
  });
}

export function useAdminLoginMutation(
  options?: Omit<
    UseMutationOptions<AdminAuthResponseDTO, Error, AdminLoginDTO>,
    "mutationFn"
  >,
): UseMutationResult<AdminAuthResponseDTO, Error, AdminLoginDTO> {
  return useMutation({
    mutationFn: postAdminLogin,
    ...options,
  });
}

export const adminAuthService = {
  login: postAdminLogin,

  clearSession: () => {
    storage.remove(ADMIN_USER_KEY);
    storage.remove(ADMIN_TOKEN_KEY);
  },

  logout: () => {
    adminAuthService.clearSession();
    window.location.href = "/admin/login";
  },

  getAdminUser: (): AdminUser | null => {
    return storage.get<AdminUser>(ADMIN_USER_KEY);
  },

  setAdminUser: (admin: AdminUser): void => {
    storage.set(ADMIN_USER_KEY, admin);
  },

  getToken: (): string | null => {
    return storage.get<string>(ADMIN_TOKEN_KEY);
  },
};
