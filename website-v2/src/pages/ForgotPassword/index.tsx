import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowLeft, Loader2, MailCheck } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { authService } from "@/services/auth.service"
import { AuthLayout } from "../Auth/components/AuthLayout"
import { AuthHeading } from "../Auth/components/AuthHeading"
import { FormError } from "../Auth/components/FormError"

export default function ForgotPassword() {
  const { t } = useTranslation()
  const [apiError, setApiError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .min(1, t("auth.forgotPassword.errors.emailRequired"))
          .email(t("auth.forgotPassword.errors.emailInvalid")),
      }),
    [t],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ mode: "onTouched", resolver: zodResolver(schema), defaultValues: { email: "" } })

  const onSubmit = async ({ email }: Values) => {
    setApiError(null)
    try {
      await authService.forgotPassword(email)
      setSentTo(email)
    } catch {
      // The endpoint answers "OK" even for unknown emails, so an error here is a network or server error.
      setApiError(t("auth.forgotPassword.genericError"))
    }
  }

  const backLink = (
    <Link to="/login" className="mt-8 flex items-center justify-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" aria-hidden />
      {t("auth.forgotPassword.backToLogin")}
    </Link>
  )

  if (sentTo) {
    return (
      <AuthLayout>
        <span className="mb-6 grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <AuthHeading title={t("auth.forgotPassword.successTitle")}>
          {t("auth.forgotPassword.successSubtitle", { email: sentTo })}
        </AuthHeading>
        <Button variant="outline" size="lg" className="w-full" onClick={() => setSentTo(null)}>
          {t("auth.forgotPassword.resend")}
        </Button>
        {backLink}
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthHeading title={t("auth.forgotPassword.title")}>{t("auth.forgotPassword.subtitle")}</AuthHeading>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField id="email" label={t("auth.forgotPassword.emailLabel")} error={errors.email?.message}>
          <Input
            {...fieldA11y("email", errors.email?.message)}
            type="email"
            autoComplete="email"
            autoFocus
            placeholder={t("auth.forgotPassword.emailPlaceholder")}
            {...register("email")}
          />
        </FormField>
        <FormError message={apiError} />
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {t("auth.forgotPassword.submit")}
        </Button>
      </form>
      {backLink}
    </AuthLayout>
  )
}
