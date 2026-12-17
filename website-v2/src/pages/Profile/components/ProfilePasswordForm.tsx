import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, Lock } from "@/components/icons"
import { FormField } from "@/components/common/FormField"
import { PasswordInput } from "@/components/common/PasswordInput"
import { fieldA11y } from "@/components/common/field-a11y"
import { Button } from "@/components/ui/button"
import { FormError } from "@/pages/Auth/components/FormError"
import { SectionCard } from "@/pages/Settings/components/SectionCard"
import { authService } from "@/services/auth.service"
import { parseApiError } from "@/utils/auth.utils"

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" }

/** Change password: current, new, confirm. The rules are the same as the old Profile page. */
export function ProfilePasswordForm({ email }: { email: string }) {
  const { t } = useTranslation()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("validation.currentPasswordRequired")),
          newPassword: z.string().min(8, t("validation.newPasswordTooShort")),
          confirmPassword: z.string(),
        })
        .refine((v) => v.newPassword === v.confirmPassword, {
          message: t("validation.passwordsDoNotMatch"),
          path: ["confirmPassword"],
        }),
    [t],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ mode: "onTouched", resolver: zodResolver(schema), defaultValues: EMPTY })

  const onSubmit = async ({ currentPassword, newPassword }: Values) => {
    setFormError(null)
    try {
      await authService.changePassword({ currentPassword, newPassword })
      reset(EMPTY)
      toast.success(t("profile.password.updateSuccess"))
    } catch (err) {
      // 401 here means "current password is incorrect" (the axios interceptor does not sign out for this call).
      if ((err as { response?: { status?: number } }).response?.status === 401) {
        setError("currentPassword", { message: t("profile.v2.password.currentIncorrect") }, { shouldFocus: true })
        return
      }
      setFormError(parseApiError(err))
    }
  }

  return (
    <SectionCard icon={Lock} title={t("profile.password.securityHeading")} description={t("profile.password.securitySubtitle")}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Hidden username field: password managers use it to save the new password for the right account. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />

        <div className="flex flex-col gap-0.5">
          <p className="font-bold">{t("profile.password.changeTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("profile.password.changeHint")}</p>
        </div>

        <div className="flex max-w-md flex-col gap-4">
          <FormField id="current-password" label={t("profile.password.currentLabel")} error={errors.currentPassword?.message}>
            <PasswordInput
              {...fieldA11y("current-password", errors.currentPassword?.message)}
              autoComplete="current-password"
              placeholder={t("profile.password.currentPlaceholder")}
              {...register("currentPassword")}
            />
          </FormField>
          <FormField id="new-password" label={t("profile.password.newLabel")} error={errors.newPassword?.message}>
            <PasswordInput
              {...fieldA11y("new-password", errors.newPassword?.message)}
              autoComplete="new-password"
              placeholder={t("profile.password.newPlaceholder")}
              {...register("newPassword")}
            />
          </FormField>
          <FormField id="confirm-password" label={t("profile.password.confirmLabel")} error={errors.confirmPassword?.message}>
            <PasswordInput
              {...fieldA11y("confirm-password", errors.confirmPassword?.message)}
              autoComplete="new-password"
              placeholder={t("profile.password.confirmPlaceholder")}
              {...register("confirmPassword")}
            />
          </FormField>
        </div>

        <FormError message={formError} />

        <div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? t("profile.password.updating") : t("profile.password.updateButton")}
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
