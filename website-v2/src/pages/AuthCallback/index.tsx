import { useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { CircleAlert, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { authService } from "@/services/auth.service"
import { TEACHER_HOME_PATH, studentAppLoginUrl } from "@/utils/auth.utils"
import { AuthLayout } from "../Auth/components/AuthLayout"
import { AuthHeading } from "../Auth/components/AuthHeading"

/** The backend Google sign-in returns here with ?token=… or ?error=…. */
export default function AuthCallback() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // StrictMode runs effects twice in dev. Use the token only once.
  const handled = useRef(false)
  const token = searchParams.get("token")
  const errorParam = searchParams.get("error")

  const paramError =
    errorParam || !token ? (errorParam === "account_suspended" ? t("auth.google.suspended") : t("auth.google.failed")) : null
  const [asyncError, setAsyncError] = useState<string | null>(null)
  const errorMessage = paramError ?? asyncError

  useEffect(() => {
    if (handled.current || paramError || !token) return
    handled.current = true
    authService
      .completeGoogleLogin(token)
      .then((user) => {
        if (user.role === "STUDENT") {
          authService.clearSession()
          window.location.replace(studentAppLoginUrl())
          return
        }
        navigate(TEACHER_HOME_PATH, { replace: true })
      })
      .catch(() => setAsyncError(t("auth.google.failed")))
  }, [token, paramError, navigate, t])

  return (
    <AuthLayout>
      {errorMessage ? (
        <>
          <span className="mb-6 grid size-14 place-items-center rounded-full bg-destructive-soft text-destructive">
            <CircleAlert className="size-7" aria-hidden />
          </span>
          <AuthHeading title={t("auth.google.errorTitle")}>{errorMessage}</AuthHeading>
          <Button size="lg" className="w-full" onClick={() => navigate("/login", { replace: true })}>
            {t("auth.google.backToLogin")}
          </Button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 py-10 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
          <p className="font-semibold">{t("auth.google.signingIn")}</p>
        </div>
      )}
    </AuthLayout>
  )
}
