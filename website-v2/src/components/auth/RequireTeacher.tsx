import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { authService } from "@/services/auth.service"
import { storage } from "@/utils/storage.utils"
import { CURRENT_USER_KEY } from "@/hooks/use-current-user"
import type { User } from "@/types"
import { RedirectToStudentApp } from "./RedirectToStudentApp"

/**
 * Guards the teacher pages.
 * - No token: go to /login and come back here after sign-in (?redirect=).
 * - A student account: go to the old app.
 * An expired token still passes here. The axios 401 handler then sends the user to /login.
 */
export function RequireTeacher({ children }: { children: ReactNode }) {
  const location = useLocation()

  if (!authService.isAuthenticated()) {
    const back = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${back}`} replace />
  }

  if (storage.get<User>(CURRENT_USER_KEY)?.role === "STUDENT") {
    return <RedirectToStudentApp />
  }

  return children
}
