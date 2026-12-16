import { useEffect } from "react"
import { Loader2 } from "@/components/icons"
import { authService } from "@/services/auth.service"
import { studentAppLoginUrl } from "@/utils/auth.utils"

/** Students use the old app until Phase 5. Clear this app's session and send them there. */
export function RedirectToStudentApp() {
  useEffect(() => {
    authService.clearSession()
    window.location.replace(studentAppLoginUrl())
  }, [])

  return (
    <div className="grid min-h-svh place-items-center">
      <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
    </div>
  )
}
