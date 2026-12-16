import { useTranslation } from "react-i18next"

export function OrDivider() {
  const { t } = useTranslation()
  return (
    <div className="my-6 flex items-center gap-4 text-sm font-semibold text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {t("auth.login.or")}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
