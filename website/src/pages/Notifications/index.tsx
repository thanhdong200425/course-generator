import { useEffect, useMemo, useState } from 'react';
import { Skeleton } from '@heroui/react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { useActivityPrefs } from '@/utils/useActivityPrefs';
import type { ActivityFilter } from '@/types/models/notification.model';
import { useTeacherActivityFeedQuery } from '@/services/teacher-activity.service';
import { groupActivityItems } from '@/utils/activity-feed.utils';
import {
  filterItemsByPrefs,
  filterNeedsAttentionByPrefs,
} from '@/utils/activity-prefs.utils';
import { authService } from '@/services/auth.service';
import NotificationsHeader from './components/NotificationsHeader';
import NeedsAttentionStrip from './components/NeedsAttentionStrip';
import ActivityFilters from './components/ActivityFilters';
import ActivityGroup from './components/ActivityGroup';
import ActivityEmptyState from './components/ActivityEmptyState';

const FILTER_LABELS: Record<ActivityFilter, string> = {
  all: 'All',
  exam: 'Exams',
  session: 'Sessions',
  upload: 'Uploads',
  credit: 'Credits',
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [teacherName, setTeacherName] = useState<string>();
  const prefs = useActivityPrefs();
  const { data, isLoading, isError } = useTeacherActivityFeedQuery(filter);

  useEffect(() => {
    authService.getProfile().then((user) => {
      if (user?.name) setTeacherName(user.name);
    });
  }, []);

  const filteredItems = useMemo(
    () => filterItemsByPrefs(data?.items ?? [], prefs),
    [data?.items, prefs],
  );

  const filteredAttention = useMemo(
    () => filterNeedsAttentionByPrefs(data?.needsAttention ?? [], prefs),
    [data?.needsAttention, prefs],
  );

  const groups = useMemo(
    () => groupActivityItems(filteredItems),
    [filteredItems],
  );

  const isEmpty = !isLoading && groups.length === 0;

  return (
    <DashboardLayout>
      <div className="mx-auto flex max-w-3xl flex-col gap-6 pb-12">
        <NotificationsHeader teacherName={teacherName} />

        {isLoading && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        )}

        {isError && (
          <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-error">
            Could not load your activity feed. Please sign in again.
          </p>
        )}

        {data && !isLoading && (
          <>
            <NeedsAttentionStrip items={filteredAttention} />

            <div className="rounded-2xl border border-gray-100 bg-white/60 p-4 shadow-sm backdrop-blur-sm">
              <ActivityFilters active={filter} onChange={setFilter} />
            </div>

            {isEmpty ? (
              <ActivityEmptyState filterLabel={FILTER_LABELS[filter]} />
            ) : (
              <div className="flex flex-col gap-8">
                {groups.map((group) => (
                  <ActivityGroup key={group.bucket} group={group} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
