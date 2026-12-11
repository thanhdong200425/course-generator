import { useMemo, useState } from 'react';
import { toast } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import type { ActivityPrefKey } from '@/types/models/activity-prefs.model';
import type { ActivityVisibilityPrefs } from '@/types/models/activity-prefs.model';
import {
  loadActivityPrefs,
  resetActivityPrefs,
  saveActivityPrefs,
} from '@/utils/activity-prefs.storage';
import { ACTIVITY_PREF_ITEMS } from '../activity-prefs.config';
import SettingsSection from './SettingsSection';
import ActivityPrefsGroup from './ActivityPrefsGroup';
import SettingsFormActions from './SettingsFormActions';

export default function ActivityVisibilityPanel() {
  const { t } = useTranslation();
  const [prefs, setPrefs] = useState<ActivityVisibilityPrefs>(() => loadActivityPrefs());
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const feedItems = useMemo(
    () => ACTIVITY_PREF_ITEMS.filter((item) => item.group === 'feed'),
    [],
  );
  const attentionItems = useMemo(
    () => ACTIVITY_PREF_ITEMS.filter((item) => item.group === 'attention'),
    [],
  );

  const handleToggle = (key: ActivityPrefKey, checked: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: checked }));
  };

  const handleSave = () => {
    try {
      saveActivityPrefs(prefs);
      setSavedAt(new Date().toISOString());
      toast.success(t('settings.activity.saveSuccess'));
    } catch {
      toast.danger(t('settings.activity.saveError'));
    }
  };

  const handleReset = () => {
    const defaults = resetActivityPrefs();
    setPrefs(defaults);
    setSavedAt(null);
  };

  return (
    <SettingsSection
      title={t('settings.activity.title')}
      description={t('settings.activity.description')}
    >
      <div className="flex flex-col gap-6">
        <ActivityPrefsGroup
          title={t('settings.activity.feedGroup')}
          items={feedItems}
          prefs={prefs}
          onToggle={handleToggle}
        />
        <ActivityPrefsGroup
          title={t('settings.activity.attentionGroup')}
          items={attentionItems}
          prefs={prefs}
          onToggle={handleToggle}
        />

        <SettingsFormActions
          onSave={handleSave}
          onReset={handleReset}
          savedAt={savedAt}
        />
      </div>
    </SettingsSection>
  );
}
