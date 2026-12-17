import { useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { Bell, CheckCircle2, RotateCw, Save } from "@/components/icons"
import { Button } from "@/components/ui/button"
import type { ActivityPrefKey, ActivityVisibilityPrefs } from "@/types/models/activity-prefs.model"
import { loadActivityPrefs, resetActivityPrefs, saveActivityPrefs } from "@/utils/activity-prefs.storage"
import { ACTIVITY_PREF_ITEMS, type ActivityPrefConfigItem } from "../activity-prefs.config"
import { PrefToggleRow } from "./PrefToggleRow"
import { SectionCard } from "./SectionCard"

const FEED_ITEMS = ACTIVITY_PREF_ITEMS.filter((item) => item.group === "feed")
const ATTENTION_ITEMS = ACTIVITY_PREF_ITEMS.filter((item) => item.group === "attention")

/**
 * "Hiển thị hoạt động": which activity types show on Notifications.
 * Kept like the old app: switches change a draft, "Lưu thay đổi" saves it, "Khôi phục mặc định" turns all on and saves.
 * Saved in localStorage on this device only.
 */
export function ActivityVisibilityPanel() {
  const { t, i18n } = useTranslation()
  const [prefs, setPrefs] = useState<ActivityVisibilityPrefs>(() => loadActivityPrefs())
  const [savedAt, setSavedAt] = useState<Date | null>(null)

  const onToggle = (key: ActivityPrefKey, checked: boolean) => setPrefs((prev) => ({ ...prev, [key]: checked }))

  const onSave = () => {
    try {
      saveActivityPrefs(prefs)
      setSavedAt(new Date())
      toast.success(t("settings.activity.saveSuccess"))
    } catch {
      toast.error(t("settings.activity.saveError"))
    }
  }

  const onReset = () => {
    setPrefs(resetActivityPrefs())
    setSavedAt(null)
  }

  return (
    <SectionCard icon={Bell} title={t("settings.activity.title")} description={t("settings.activity.description")}>
      <div className="flex flex-col gap-6">
        <PrefsGroup title={t("settings.activity.feedGroup")} items={FEED_ITEMS} prefs={prefs} onToggle={onToggle} />
        <PrefsGroup title={t("settings.activity.attentionGroup")} items={ATTENTION_ITEMS} prefs={prefs} onToggle={onToggle} />

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={onSave}>
            <Save aria-hidden />
            {t("settings.actions.save")}
          </Button>
          <Button variant="ghost" onClick={onReset}>
            <RotateCw aria-hidden />
            {t("settings.actions.reset")}
          </Button>
          {savedAt && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success" role="status">
              <CheckCircle2 className="size-4" aria-hidden />
              {t("settings.actions.savedAt", {
                time: savedAt.toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" }),
              })}
            </span>
          )}
        </div>
      </div>
    </SectionCard>
  )
}

interface GroupProps {
  title: string
  items: ActivityPrefConfigItem[]
  prefs: ActivityVisibilityPrefs
  onToggle: (key: ActivityPrefKey, checked: boolean) => void
}

/** A titled list of switch rows on a soft background. */
function PrefsGroup({ title, items, prefs, onToggle }: GroupProps) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      <h3 className="px-1 text-sm font-extrabold text-muted-foreground">{title}</h3>
      <div className="divide-y divide-border rounded-3xl bg-muted/60 px-5">
        {items.map((item) => (
          <PrefToggleRow
            key={item.key}
            label={t(item.labelKey)}
            description={t(item.descriptionKey)}
            checked={prefs[item.key]}
            onChange={(checked) => onToggle(item.key, checked)}
          />
        ))}
      </div>
    </div>
  )
}
