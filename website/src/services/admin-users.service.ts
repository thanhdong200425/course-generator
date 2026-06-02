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
import type { AdminUserApiItem } from "../types/models/user.model";
import type { AdminUserItem } from "../pages/AdminUsers/mock";

function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLastActive(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

export function mapToAdminUserItem(item: AdminUserApiItem): AdminUserItem {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    role: item.role === "TEACHER" ? "Teacher" : "Student",
    status: item.status === "ACTIVE" ? "Active" : "Suspended",
    joined: formatJoined(item.createdAt),
    lastActive: formatLastActive(item.updatedAt),
    tests: item._count.studentSubmissions,
  };
}

export async function getAdminUsers(): Promise<AdminUserItem[]> {
  const data = await axiosInstance.get(API_ENDPOINTS.ADMIN.USERS.BASE);
  return (data as unknown as AdminUserApiItem[]).map(mapToAdminUserItem);
}

export function useAdminUsersQuery(
  options?: Omit<
    UseQueryOptions<AdminUserItem[], Error>,
    "queryKey" | "queryFn"
  >,
): UseQueryResult<AdminUserItem[], Error> {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: getAdminUsers,
    ...options,
  });
}

export async function suspendUser(id: string): Promise<void> {
  await axiosInstance.patch(API_ENDPOINTS.ADMIN.USERS.SUSPEND(id));
}

export function useSuspendUserMutation(
  options?: Omit<UseMutationOptions<void, Error, string>, "mutationFn">,
): UseMutationResult<void, Error, string> {
  return useMutation({ mutationFn: suspendUser, ...options });
}

export async function activateUser(id: string): Promise<void> {
  await axiosInstance.patch(API_ENDPOINTS.ADMIN.USERS.ACTIVATE(id));
}

export function useActivateUserMutation(
  options?: Omit<UseMutationOptions<void, Error, string>, "mutationFn">,
): UseMutationResult<void, Error, string> {
  return useMutation({ mutationFn: activateUser, ...options });
}

export async function deleteUser(id: string): Promise<void> {
  await axiosInstance.delete(API_ENDPOINTS.ADMIN.USERS.DELETE(id));
}

export function useDeleteUserMutation(
  options?: Omit<UseMutationOptions<void, Error, string>, "mutationFn">,
): UseMutationResult<void, Error, string> {
  return useMutation({ mutationFn: deleteUser, ...options });
}

export async function sendResetLink(id: string): Promise<void> {
  await axiosInstance.post(API_ENDPOINTS.ADMIN.USERS.SEND_RESET_LINK(id));
}

export function useSendResetLinkMutation(
  options?: Omit<UseMutationOptions<void, Error, string>, "mutationFn">,
): UseMutationResult<void, Error, string> {
  return useMutation({ mutationFn: sendResetLink, ...options });
}
