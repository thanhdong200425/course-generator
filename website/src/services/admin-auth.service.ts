import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import { storage } from "../utils/storage.utils";
import type { AdminLoginDTO, AdminAuthResponseDTO, AdminUser } from "../types";
import { axiosInstance } from "../api/axios.instance";
import { API_ENDPOINTS } from "../api/endpoints";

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

  getToken: (): string | null => {
    return storage.get<string>(ADMIN_TOKEN_KEY);
  },
};
