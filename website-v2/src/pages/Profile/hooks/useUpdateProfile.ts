import { useMutation, useQueryClient } from "@tanstack/react-query"
import { authService } from "@/services/auth.service"
import type { User } from "@/types"

export interface ProfileValues {
  name: string
  email: string
}

/**
 * Saves the name and email.
 * authService.updateProfile already writes the new user to localStorage (`graduation_current_user`).
 * Here we also update the ["me"] query (useCurrentUser), so the sidebar user menu shows the new name at once.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: ProfileValues) => authService.updateProfile(values),
    onSuccess: (updated) => {
      queryClient.setQueryData<User | null>(["me"], (old) => ({ ...old, ...updated }))
    },
  })
}
