import { Link, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft, Construction, ExternalLink } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { configs } from "@/configs"

/** Placeholder for teacher pages that later phases rebuild. Links to the same page in the old app. */
export default function ComingSoon() {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()

  return (
    <Card className="mx-auto mt-10 max-w-lg items-center px-8 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-accent text-accent-foreground">
        <Construction className="size-8" aria-hidden />
      </span>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{t("shell.comingSoonTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("shell.comingSoonDesc")}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" asChild>
          <Link to="/dashboard">
            <ArrowLeft aria-hidden />
            {t("shell.backToDashboard")}
          </Link>
        </Button>
        <Button asChild>
          <a href={`${configs.studentAppUrl}${pathname}${search}`} target="_blank" rel="noreferrer">
            {t("shell.openOldApp")}
            <ExternalLink aria-hidden />
          </a>
        </Button>
      </div>
    </Card>
  )
}
