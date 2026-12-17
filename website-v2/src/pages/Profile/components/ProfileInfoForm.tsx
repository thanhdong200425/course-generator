import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, RotateCw, Save, UserRound } from "@/components/icons"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormError } from "@/pages/Auth/components/FormError"
import { SectionCard } from "@/pages/Settings/components/SectionCard"
import type { User } from "@/types"
import { useUpdateProfile, type ProfileValues } from "../hooks/useUpdateProfile"
import { profileSaveError } from "../profile-errors"

/**
 * Name and email, always editable.
 * "Lưu thay đổi" is on only when a value changed. "Hoàn tác" shows when there are changes.
 */
export function ProfileInfoForm({ user }: { user: User }) {
  const { t } = useTranslation()
  const updateProfile = useUpdateProfile()
  const [formError, setFormError] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(1, t("validation.nameRequired")).max(100, t("profile.v2.nameTooLong")),
        email: z.string().trim().min(1, t("validation.emailRequired")).email(t("validation.emailInvalid")),
      }),
    [t],
  )

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileValues>({
    mode: "onTouched",
    resolver: zodResolver(schema),
    // `values` follows the loaded user. keepDirtyValues keeps what the teacher is typing when the user reloads.
    values: { name: user.name ?? "", email: user.email ?? "" },
    resetOptions: { keepDirtyValues: true },
  })

  const onSubmit = async (values: ProfileValues) => {
    setFormError(null)
    try {
      const updated = await updateProfile.mutateAsync(values)
      reset({ name: updated.name, email: updated.email })
      toast.success(t("profile.updateSuccess"))
    } catch (err) {
      const error = profileSaveError(err, t)
      if (error.field) setError(error.field, { message: error.message }, { shouldFocus: true })
      else setFormError(error.message)
    }
  }

  const onUndo = () => {
    setFormError(null)
    reset({ name: user.name ?? "", email: user.email ?? "" })
  }

  return (
    <SectionCard icon={UserRound} title={t("profile.accountInfo")} description={t("profile.v2.accountDescription")}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="profile-name" label={t("profile.fullNameLabel")} error={errors.name?.message}>
            <Input {...fieldA11y("profile-name", errors.name?.message)} autoComplete="name" {...register("name")} />
          </FormField>
          <FormField id="profile-email" label={t("profile.emailLabel")} error={errors.email?.message}>
            <Input {...fieldA11y("profile-email", errors.email?.message)} type="email" autoComplete="email" {...register("email")} />
          </FormField>
        </div>

        <FormError message={formError} />

        <div className="flex flex-wrap items-center justify-end gap-3">
          {isDirty && <span className="w-full text-sm font-semibold text-muted-foreground sm:mr-auto sm:w-auto">{t("profile.v2.unsaved")}</span>}
          {isDirty && (
            <Button type="button" variant="ghost" onClick={onUndo} disabled={isSubmitting}>
              <RotateCw aria-hidden />
              {t("profile.v2.undo")}
            </Button>
          )}
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {isSubmitting ? t("profile.v2.saving") : t("profile.saveChanges")}
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
