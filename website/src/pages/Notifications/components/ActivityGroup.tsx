import { useTranslation } from 'react-i18next';
import type { ActivityGroup as ActivityGroupType } from '@/types/models/notification.model';
import ActivityItem from './ActivityItem';

interface ActivityGroupProps {
  group: ActivityGroupType;
}

export default function ActivityGroup({ group }: ActivityGroupProps) {
  const { t } = useTranslation();
  // Translate via the stable `bucket` key (today/yesterday/earlier) so the
  // English `label` from the grouping util isn't shown directly.
  const label = t(`notifications.dateGroups.${group.bucket}`);
  return (
    <section aria-label={label} className="flex flex-col gap-3">
      <h3 className="px-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </h3>
      <div className="flex flex-col gap-2" role="feed">
        {group.items.map((item) => (
          <ActivityItem key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
