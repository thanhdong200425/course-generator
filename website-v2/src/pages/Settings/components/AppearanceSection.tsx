import { useTranslation } from "react-i18next"
import { InfoIcon, Palette } from "@/components/icons"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { LanguagePicker } from "./LanguagePicker"
import { PrefToggleRow } from "./PrefToggleRow"
import { SectionCard } from "./SectionCard"
import { ThemePicker } from "./ThemePicker"

/**
 * "Giao diện": theme, language, reduce motion. Every change applies at once (no Save button).
 * The top bar menus and the account menu use the same stores, so they stay in sync.
 */
export function AppearanceSection() {
  const { t } = useTranslation()
  const { reduced, isExplicit, setReduced } = useMotionPreference()

  return (
    <SectionCard icon={Palette} title={t("settings.v2.appearance.title")} description={t("settings.v2.appearance.description")}>
      <div className="flex flex-col gap-6">
        <ThemePicker />
        <div className="h-px bg-border" aria-hidden />
        <LanguagePicker />
        <div className="h-px bg-border" aria-hidden />
        <PrefToggleRow
          label={t("shell.reduceMotion")}
          description={
            <>
              {t("settings.v2.appearance.reduceMotionHint")}
              {!isExplicit && (
                <span className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
                  <InfoIcon className="size-3.5 shrink-0" aria-hidden />
                  {t("settings.v2.appearance.followsSystem")}
                </span>
              )}
            </>
          }
          checked={reduced}
          onChange={setReduced}
        />
      </div>
    </SectionCard>
  )
}
