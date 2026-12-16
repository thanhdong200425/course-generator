import type {
  ActivityDateBucket,
  ActivityGroup,
  ActivityItem,
} from '@/types/models/notification.model';

const BUCKET_LABELS: Record<ActivityDateBucket, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  earlier: 'Earlier',
};

function getDateBucket(iso: string): ActivityDateBucket {
  const date = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) return 'today';
  if (date >= startOfYesterday) return 'yesterday';
  return 'earlier';
}

export function groupActivityItems(items: ActivityItem[]): ActivityGroup[] {
  const order: ActivityDateBucket[] = ['today', 'yesterday', 'earlier'];
  const buckets = new Map<ActivityDateBucket, ActivityItem[]>();

  for (const item of items) {
    const bucket = getDateBucket(item.occurredAt);
    const list = buckets.get(bucket) ?? [];
    list.push(item);
    buckets.set(bucket, list);
  }

  return order
    .filter((bucket) => (buckets.get(bucket)?.length ?? 0) > 0)
    .map((bucket) => ({
      bucket,
      label: BUCKET_LABELS[bucket],
      items: buckets.get(bucket) ?? [],
    }));
}
