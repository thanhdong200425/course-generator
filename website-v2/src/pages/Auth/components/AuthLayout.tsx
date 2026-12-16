import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Check } from "@/components/icons"
import { BrandMark } from "@/components/common/BrandMark"
import { LanguageMenu } from "@/components/layout/LanguageMenu"
import { ThemeMenu } from "@/components/layout/ThemeMenu"

const POINTS = ["auth.panel.point1", "auth.panel.point2", "auth.panel.point3"] as const

/**
 * Two columns on large screens: the hero panel (left) and the form (right).
 * Small screens show only the form. Pages pass the form as children.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="m-4 hidden flex-col justify-between rounded-4xl bg-hero p-12 text-hero-foreground shadow-[0_6px_0_var(--hero-edge)] lg:flex">
        <BrandMark tone="hero" />
        <div className="max-w-md">
          <h2 className="text-4xl leading-tight font-extrabold tracking-tight text-balance">{t("auth.panel.title")}</h2>
          <p className="mt-4 text-base text-hero-muted">{t("auth.panel.desc")}</p>
          <ul className="mt-8 flex flex-col gap-4">
            {POINTS.map((key) => (
              <li key={key} className="flex items-center gap-3 font-semibold">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-hero-foreground/15">
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-hero-muted">© {new Date().getFullYear()} {t("brand.name")}</p>
      </aside>

      <main className="relative flex flex-col px-6 py-6 md:px-12">
        <div className="flex items-center justify-between gap-2">
          <BrandMark compact className="lg:invisible" />
          <div className="flex items-center gap-1">
            <LanguageMenu />
            <ThemeMenu />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </main>
    </div>
  )
}
