import type { TFunction } from "i18next"

export type ProfileField = "name" | "email"

/** A save error. `field` is set when the error belongs to one input. */
export interface ProfileSaveError {
  field?: ProfileField
  message: string
}

type ApiError = { response?: { status?: number; data?: { message?: unknown } } }

/** Turns an error from PATCH /users/:id into a message. Same cases as the old Profile page. */
export function profileSaveError(err: unknown, t: TFunction): ProfileSaveError {
  const response = (err as ApiError)?.response
  if (!response) return { message: t("profile.errors.networkError") }

  const { status, data } = response
  if (status === 409) return { field: "email", message: t("profile.errors.emailTaken") }
  if (status === 400) {
    const message = data?.message
    if (Array.isArray(message)) {
      const texts = message.map(String)
      if (texts.some((m) => m.includes("must be an email"))) return { field: "email", message: t("validation.emailInvalid") }
      if (texts.some((m) => m.includes("should not be empty"))) return { field: "name", message: t("validation.nameRequired") }
      return { message: texts[0] || t("profile.errors.invalidData") }
    }
    return { message: typeof message === "string" && message ? message : t("profile.errors.invalidData") }
  }
  if (status === 401) return { message: t("profile.errors.sessionExpired") }
  return { message: t("profile.errors.serverError") }
}
