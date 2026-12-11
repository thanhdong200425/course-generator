import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Card } from '@heroui/react';

interface ActivityEmptyStateProps {
  filterLabel?: string;
}

export default function ActivityEmptyState({
  filterLabel,
}: ActivityEmptyStateProps) {
  const { t } = useTranslation();
  return (
    <Card className="border border-gray-100 bg-white/80 shadow-sm">
      <Card.Content className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-primary">
          <svg
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-slate-900">
          {t('notifications.empty.title')}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          {filterLabel
            ? t('notifications.empty.filtered', { filterLabel })
            : t('notifications.empty.generic')}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/upload-hub">
            <Button variant="outline" className="font-semibold">
              {t('notifications.empty.uploadHub')}
            </Button>
          </Link>
          <Link to="/create-exam">
            <Button className="font-semibold">
              {t('notifications.empty.createExam')}
            </Button>
          </Link>
        </div>
      </Card.Content>
    </Card>
  );
}
