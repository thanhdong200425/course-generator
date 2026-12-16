import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Link2Off, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { PasswordInput } from "@/components/common/PasswordInput"
import { axiosInstance } from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import { AuthLayout } from "../Auth/components/AuthLayout"
import { AuthHeading } from "../Auth/components/AuthHeading"
import { FormError } from "../Auth/components/FormError"

export default function ResetPassword() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const [apiError, setApiError] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z
        .object({
          newPassword: z.string().min(8, t("auth.errors.passwordMin")),
          confirmPassword: z.string().min(1, t("auth.resetPassword.confirmRequired")),
        })
        .refine((d) => d.newPassword === d.confirmPassword, {
          message: t("auth.resetPassword.mismatch"),
          path: ["confirmPassword"],
        }),
    [t],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ mode: "onTouched", resolver: zodResolver(schema) })

  if (!token) {
    return (
      <AuthLayout>
        <span className="mb-6 grid size-14 place-items-center rounded-full bg-destructive-soft text-destructive">
          <Link2Off className="size-7" aria-hidden />
        </span>
        <AuthHeading title={t("auth.resetPassword.invalidTitle")}>{t("auth.resetPassword.invalidBody")}</AuthHeading>
        <Button size="lg" className="w-full" asChild>
          <Link to="/forgot-password">{t("auth.forgotPassword.submit")}</Link>
        </Button>
      </AuthLayout>
    )
  }

  const onSubmit = async ({ newPassword }: Values) => {
    setApiError(null)
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword })
      toast.success(t("auth.resetPassword.success"))
      navigate("/login", { replace: true })
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setApiError((Array.isArray(msg) ? msg[0] : msg) ?? t("auth.resetPassword.genericError"))
    }
  }

  return (
    <AuthLayout>
      <AuthHeading title={t("auth.resetPassword.title")}>{t("auth.resetPassword.subtitle")}</AuthHeading>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField id="newPassword" label={t("auth.resetPassword.newPassword")} error={errors.newPassword?.message}>
          <PasswordInput
            {...fieldA11y("newPassword", errors.newPassword?.message)}
            autoComplete="new-password"
            placeholder={t("auth.signup.passwordPlaceholder")}
            {...register("newPassword")}
          />
        </FormField>
        <FormField id="confirmPassword" label={t("auth.resetPassword.confirmPassword")} error={errors.confirmPassword?.message}>
          <PasswordInput
            {...fieldA11y("confirmPassword", errors.confirmPassword?.message)}
            autoComplete="new-password"
            placeholder={t("auth.resetPassword.confirmPlaceholder")}
            {...register("confirmPassword")}
          />
        </FormField>
        <FormError message={apiError} />
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {isSubmitting ? t("auth.resetPassword.submitting") : t("auth.resetPassword.submit")}
        </Button>
      </form>
    </AuthLayout>
  )
}
