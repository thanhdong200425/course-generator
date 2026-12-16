import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { GoogleIcon } from "@/components/icons/GoogleIcon"
import { configs } from "@/configs"

/**
 * Starts the backend Google sign-in. role=TEACHER makes a new Google account a teacher.
 * Note: the backend sends the user back to its FRONTEND_URL. In dev that is the old app (5173) unless you change it.
 */
export function GoogleButton() {
  const { t } = useTranslation()

  const handleClick = () => {
    const base = configs.googleAuthUrl
    window.location.assign(base && base !== "#" ? `${base}?role=TEACHER` : base)
  }

  return (
    <Button type="button" variant="outline" size="lg" className="w-full" onClick={handleClick}>
      <GoogleIcon />
      {t("auth.login.google")}
    </Button>
  )
}
