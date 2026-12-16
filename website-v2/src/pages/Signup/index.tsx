import { useMemo, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowRight, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { PasswordInput } from "@/components/common/PasswordInput"
import { authService } from "@/services/auth.service"
import { TEACHER_HOME_PATH, parseApiError } from "@/utils/auth.utils"
import { AuthLayout } from "../Auth/components/AuthLayout"
import { AuthHeading } from "../Auth/components/AuthHeading"
import { FormError } from "../Auth/components/FormError"
import { GoogleButton } from "../Auth/components/GoogleButton"
import { OrDivider } from "../Auth/components/OrDivider"
import { PasswordStrength } from "../Auth/components/PasswordStrength"

/** Teacher sign-up. Students sign up on the old app. */
export default function Signup() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [agreed, setAgreed] = useState(false)

  const schema = useMemo(
    () =>
      z.object({
        // One "full name" field. Why: first/last name fields put Vietnamese names in the wrong order.
        name: z.string().trim().min(1, t("auth.errors.required")),
        email: z.string().trim().min(1, t("auth.errors.emailRequired")).email(t("auth.errors.emailInvalid")),
        password: z.string().min(8, t("auth.errors.passwordMin")),
      }),
    [t],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ mode: "onTouched", resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "" } })

  const password = useWatch({ control, name: "password" })

  if (authService.isAuthenticated()) return <Navigate to={TEACHER_HOME_PATH} replace />

  const onSubmit = async (values: Values) => {
    setFormError(null)
    try {
      await authService.signup({ ...values, role: "TEACHER" })
      navigate(TEACHER_HOME_PATH, { replace: true })
    } catch (err) {
      setFormError(parseApiError(err))
    }
  }

  return (
    <AuthLayout>
      <AuthHeading title={t("auth.signup.title")}>{t("auth.signup.subtitle")}</AuthHeading>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField id="name" label={t("auth.fields.fullName")} error={errors.name?.message}>
          <Input
            {...fieldA11y("name", errors.name?.message)}
            autoComplete="name"
            placeholder={t("auth.fields.fullNamePlaceholder")}
            {...register("name")}
          />
        </FormField>

        <FormField id="email" label={t("auth.fields.email")} error={errors.email?.message}>
          <Input
            {...fieldA11y("email", errors.email?.message)}
            type="email"
            autoComplete="email"
            placeholder={t("auth.fields.emailPlaceholder")}
            {...register("email")}
          />
        </FormField>

        <FormField id="password" label={t("auth.fields.password")} error={errors.password?.message}>
          <PasswordInput
            {...fieldA11y("password", errors.password?.message)}
            autoComplete="new-password"
            placeholder={t("auth.signup.passwordPlaceholder")}
            {...register("password")}
          />
          <PasswordStrength password={password} />
        </FormField>

        <div className="flex items-start gap-3">
          <Checkbox id="terms" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" />
          <Label htmlFor="terms" className="leading-snug font-medium text-muted-foreground">
            {t("auth.signup.terms")}
          </Label>
        </div>

        <FormError message={formError} />

        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting || !agreed}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {t("auth.signup.submit")}
          {!isSubmitting && <ArrowRight aria-hidden />}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton />

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("auth.signup.haveAccount")}{" "}
        <Link to="/login" className="font-bold text-primary hover:underline">
          {t("auth.signup.signIn")}
        </Link>
      </p>
    </AuthLayout>
  )
}
