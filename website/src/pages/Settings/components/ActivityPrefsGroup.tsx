import { useTranslation } from 'react-i18next';
import type { ActivityPrefConfigItem } from '../activity-prefs.config';
import type { ActivityVisibilityPrefs } from '@/types/models/activity-prefs.model';
import PrefToggleRow from './PrefToggleRow';

interface ActivityPrefsGroupProps {
  title: string;
  items: ActivityPrefConfigItem[];
  prefs: ActivityVisibilityPrefs;
  onToggle: (key: ActivityPrefConfigItem['key'], checked: boolean) => void;
}

export default function ActivityPrefsGroup({
  title,
  items,
  prefs,
  onToggle,
}: ActivityPrefsGroupProps) {
  const { t } = useTranslation();

  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
        {title}
      </h3>
      <div className="divide-y divide-gray-50 rounded-xl border border-gray-100 bg-slate-50/40 px-4">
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
  );
}
