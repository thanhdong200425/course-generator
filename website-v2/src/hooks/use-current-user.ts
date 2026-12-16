import { useQuery } from "@tanstack/react-query"
import { authService } from "@/services/auth.service"
import { storage } from "@/utils/storage.utils"
import type { User } from "@/types"

/** Same key as auth.service.ts uses to cache the signed-in user. */
export const CURRENT_USER_KEY = "graduation_current_user"

/**
 * The signed-in user. Shows the cached user at once, then loads GET /auth/me.
 * Why placeholderData and not initialData: initialData counts as fresh, so the profile would not reload.
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => authService.getProfile(),
    placeholderData: () => storage.get<User>(CURRENT_USER_KEY),
    staleTime: 5 * 60_000,
  })
}

/** The name to greet: the given name. Vietnamese puts it last ("Nguyễn Thị Lan" → "Lan"). */
export function greetingName(fullName: string | undefined, language: string): string | undefined {
  const parts = fullName?.trim().split(/\s+/).filter(Boolean)
  if (!parts?.length) return undefined
  return language.startsWith("vi") ? parts[parts.length - 1] : parts[0]
}
