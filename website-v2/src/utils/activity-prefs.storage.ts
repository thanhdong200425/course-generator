import type { ActivityVisibilityPrefs } from '@/types/models/activity-prefs.model';
import { ACTIVITY_PREF_KEYS } from '@/types/models/activity-prefs.model';
import { storage } from '@/utils/storage.utils';

export const ACTIVITY_PREFS_CHANGED_EVENT = 'activity-prefs-changed';

const STORAGE_KEY = 'teacher_activity_prefs_v1';

export const DEFAULT_ACTIVITY_PREFS: ActivityVisibilityPrefs = Object.fromEntries(
  ACTIVITY_PREF_KEYS.map((key) => [key, true]),
) as ActivityVisibilityPrefs;

function mergePrefs(
  partial: Partial<ActivityVisibilityPrefs> | null,
): ActivityVisibilityPrefs {
  return {
    ...DEFAULT_ACTIVITY_PREFS,
    ...partial,
  };
}

export function loadActivityPrefs(): ActivityVisibilityPrefs {
  return mergePrefs(storage.get<Partial<ActivityVisibilityPrefs>>(STORAGE_KEY));
}

export function saveActivityPrefs(
  patch: Partial<ActivityVisibilityPrefs>,
): ActivityVisibilityPrefs {
  const next = mergePrefs({ ...loadActivityPrefs(), ...patch });
  storage.set(STORAGE_KEY, next);
  window.dispatchEvent(new CustomEvent(ACTIVITY_PREFS_CHANGED_EVENT, { detail: next }));
  return next;
}

export function resetActivityPrefs(): ActivityVisibilityPrefs {
  storage.set(STORAGE_KEY, DEFAULT_ACTIVITY_PREFS);
  window.dispatchEvent(
    new CustomEvent(ACTIVITY_PREFS_CHANGED_EVENT, { detail: DEFAULT_ACTIVITY_PREFS }),
  );
  return { ...DEFAULT_ACTIVITY_PREFS };
}
