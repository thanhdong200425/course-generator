import { useState } from 'react';
import { Button } from '@heroui/react';
import type { AdminAlertKey, AdminAlertPrefs } from '@/types/models/admin-alerts.model';
import {
  loadAdminAlertPrefs,
  resetAdminAlertPrefs,
  saveAdminAlertPrefs,
} from '@/utils/admin-alerts.storage';
import { ADMIN_ALERT_ITEMS } from '../admin-alerts.config';
import AdminSettingsCard from './AdminSettingsCard';
import AdminToggleSwitch from './AdminToggleSwitch';

export default function AdminAlertsCard() {
  const [prefs, setPrefs] = useState<AdminAlertPrefs>(() => loadAdminAlertPrefs());
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const handleToggle = (key: AdminAlertKey, checked: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: checked }));
  };

  const handleSave = () => {
    saveAdminAlertPrefs(prefs);
    setSavedAt(new Date().toISOString());
  };

  const handleReset = () => {
    const defaults = resetAdminAlertPrefs();
    setPrefs(defaults);
    setSavedAt(null);
  };

  return (
    <AdminSettingsCard
      title="Admin alerts"
      description="Choose which events should surface in the admin panel. Stored on this device until server sync is available."
    >
      <div className="divide-y divide-[#F0F1F3]">
        {ADMIN_ALERT_ITEMS.map((item) => (
          <div key={item.key} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[#111218]">{item.label}</p>
              <p className="mt-0.5 text-[12px] text-[#8A8D96]">{item.description}</p>
            </div>
            <AdminToggleSwitch
              checked={prefs[item.key]}
              onChange={(checked) => handleToggle(item.key, checked)}
              aria-label={item.label}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onPress={handleSave} className="font-semibold">
          Save changes
        </Button>
        <Button variant="outline" onPress={handleReset}>
          Reset to defaults
        </Button>
        {savedAt && (
          <span className="text-xs text-[#00BC7D]">
            Saved at{' '}
            {new Date(savedAt).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
      </div>
    </AdminSettingsCard>
  );
}
