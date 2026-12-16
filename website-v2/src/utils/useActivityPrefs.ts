import { useEffect, useState } from 'react';
import type { ActivityVisibilityPrefs } from '@/types/models/activity-prefs.model';
import {
  ACTIVITY_PREFS_CHANGED_EVENT,
  loadActivityPrefs,
} from '@/utils/activity-prefs.storage';

export function useActivityPrefs(): ActivityVisibilityPrefs {
  const [prefs, setPrefs] = useState<ActivityVisibilityPrefs>(loadActivityPrefs);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<ActivityVisibilityPrefs>;
      setPrefs(custom.detail ?? loadActivityPrefs());
    };

    window.addEventListener(ACTIVITY_PREFS_CHANGED_EVENT, handler);
    return () => window.removeEventListener(ACTIVITY_PREFS_CHANGED_EVENT, handler);
  }, []);

  return prefs;
}
