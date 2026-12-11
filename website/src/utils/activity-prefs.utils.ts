import type { ActivityPrefKey } from '@/types/models/activity-prefs.model';
import type { ActivityVisibilityPrefs } from '@/types/models/activity-prefs.model';
import type { ActivityItem, ActivityType } from '@/types/models/notification.model';

export function isActivityTypeVisible(
  type: ActivityType,
  prefs: ActivityVisibilityPrefs,
): boolean {
  if (type in prefs) {
    return prefs[type as ActivityPrefKey];
  }
  return true;
}

export function filterItemsByPrefs(
  items: ActivityItem[],
  prefs: ActivityVisibilityPrefs,
): ActivityItem[] {
  return items.filter((item) => isActivityTypeVisible(item.type, prefs));
}

export function filterNeedsAttentionByPrefs(
  items: ActivityItem[],
  prefs: ActivityVisibilityPrefs,
): ActivityItem[] {
  return filterItemsByPrefs(items, prefs);
}
