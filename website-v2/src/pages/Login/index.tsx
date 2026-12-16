import { useMemo, useState } from "react"
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowRight, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { PasswordInput } from "@/components/common/PasswordInput"
import { authService } from "@/services/auth.service"
import { TEACHER_HOME_PATH, parseApiError, sanitizeRedirect, studentAppLoginUrl } from "@/utils/auth.utils"
import { AuthLayout } from "../Auth/components/AuthLayout"
import { AuthHeading } from "../Auth/components/AuthHeading"
import { FormError } from "../Auth/components/FormError"
import { GoogleButton } from "../Auth/components/GoogleButton"
import { OrDivider } from "../Auth/components/OrDivider"
import { SuspendedDialog } from "../Auth/components/SuspendedDialog"

export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // Read once: RequireTeacher sends ?redirect=<the page the user wanted>.
  const [redirectTo] = useState(() => sanitizeRedirect(searchParams.get("redirect")))
  const [formError, setFormError] = useState<string | null>(null)
  const [suspended, setSuspended] = useState(false)

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().min(1, t("auth.errors.emailRequired")),
        password: z.string().min(1, t("auth.errors.passwordRequired")),
      }),
    [t],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ mode: "onTouched", resolver: zodResolver(schema), defaultValues: { email: "", password: "" } })

  if (authService.isAuthenticated()) return <Navigate to={TEACHER_HOME_PATH} replace />

  const onSubmit = async (values: Values) => {
    setFormError(null)
    try {
      const { user } = await authService.login({ ...values, role: "TEACHER" })
      if (user.role === "STUDENT") {
        // This app has teacher pages only. Students sign in on the old app.
        authService.clearSession()
        window.location.assign(studentAppLoginUrl())
        return
      }
      navigate(redirectTo ?? TEACHER_HOME_PATH, { replace: true })
    } catch (err) {
      if ((err as { response?: { status?: number } })?.response?.status === 403) {
        setSuspended(true)
        return
      }
      setFormError(parseApiError(err))
    }
  }

  return (
    <AuthLayout>
      <SuspendedDialog open={suspended} onClose={() => setSuspended(false)} />
      <AuthHeading title={t("auth.login.title")}>{t("auth.login.subtitle")}</AuthHeading>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField id="email" label={t("auth.fields.email")} error={errors.email?.message}>
          <Input
            {...fieldA11y("email", errors.email?.message)}
            type="email"
            autoComplete="email"
            placeholder={t("auth.fields.emailPlaceholder")}
            {...register("email")}
          />
        </FormField>

        <FormField
          id="password"
          label={t("auth.fields.password")}
          error={errors.password?.message}
          labelAside={
            <Link to="/forgot-password" className="text-sm font-bold text-primary hover:underline">
              {t("auth.login.forgot")}
            </Link>
          }
        >
          <PasswordInput {...fieldA11y("password", errors.password?.message)} autoComplete="current-password" {...register("password")} />
        </FormField>

        <FormError message={formError} />

        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {t("auth.login.submit")}
          {!isSubmitting && <ArrowRight aria-hidden />}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton />

      <div className="mt-8 flex flex-col gap-2 text-center text-sm text-muted-foreground">
        <p>
          {t("auth.login.noAccount")}{" "}
          <Link to="/signup" className="font-bold text-primary hover:underline">
            {t("auth.login.createOne")}
          </Link>
        </p>
        <p>
          {t("auth.login.studentPrompt")}{" "}
          <a href={studentAppLoginUrl()} className="font-bold text-primary hover:underline">
            {t("auth.login.studentLink")}
          </a>
        </p>
      </div>
    </AuthLayout>
  )
}
