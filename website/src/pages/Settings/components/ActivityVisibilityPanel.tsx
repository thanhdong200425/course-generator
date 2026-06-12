import { useMemo, useState } from 'react';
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
    saveActivityPrefs(prefs);
    setSavedAt(new Date().toISOString());
  };

  const handleReset = () => {
    const defaults = resetActivityPrefs();
    setPrefs(defaults);
    setSavedAt(null);
  };

  return (
    <SettingsSection
      title="Activity visibility"
      description="Choose which updates appear on the Notifications page. Preferences are stored on this device."
    >
      <div className="flex flex-col gap-6">
        <ActivityPrefsGroup
          title="Activity feed"
          items={feedItems}
          prefs={prefs}
          onToggle={handleToggle}
        />
        <ActivityPrefsGroup
          title="Needs attention"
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
