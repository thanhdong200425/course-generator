import type { AdminAlertPrefs } from '@/types/models/admin-alerts.model';
import { ADMIN_ALERT_KEYS } from '@/types/models/admin-alerts.model';
import { storage } from '@/utils/storage.utils';

export const ADMIN_ALERTS_CHANGED_EVENT = 'admin-alerts-pref-changed';

const STORAGE_KEY = 'admin_alerts_prefs_v1';

export const DEFAULT_ADMIN_ALERT_PREFS: AdminAlertPrefs = Object.fromEntries(
  ADMIN_ALERT_KEYS.map((key) => [key, true]),
) as AdminAlertPrefs;

function mergePrefs(partial: Partial<AdminAlertPrefs> | null): AdminAlertPrefs {
  return { ...DEFAULT_ADMIN_ALERT_PREFS, ...partial };
}

export function loadAdminAlertPrefs(): AdminAlertPrefs {
  return mergePrefs(storage.get<Partial<AdminAlertPrefs>>(STORAGE_KEY));
}

export function saveAdminAlertPrefs(patch: Partial<AdminAlertPrefs>): AdminAlertPrefs {
  const next = mergePrefs({ ...loadAdminAlertPrefs(), ...patch });
  storage.set(STORAGE_KEY, next);
  window.dispatchEvent(new CustomEvent(ADMIN_ALERTS_CHANGED_EVENT, { detail: next }));
  return next;
}

export function resetAdminAlertPrefs(): AdminAlertPrefs {
  storage.set(STORAGE_KEY, DEFAULT_ADMIN_ALERT_PREFS);
  window.dispatchEvent(
    new CustomEvent(ADMIN_ALERTS_CHANGED_EVENT, { detail: DEFAULT_ADMIN_ALERT_PREFS }),
  );
  return { ...DEFAULT_ADMIN_ALERT_PREFS };
}
