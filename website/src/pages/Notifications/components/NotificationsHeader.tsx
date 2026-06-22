import { useTranslation } from 'react-i18next';

interface NotificationsHeaderProps {
  teacherName?: string;
}

export default function NotificationsHeader({
  teacherName,
}: NotificationsHeaderProps) {
  const { t } = useTranslation();
  return (
    <header>
      <h1 className="text-3xl font-bold text-slate-900">
        {t('notifications.header.title')}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {t('notifications.header.subtitle')}
        {teacherName && (
          <span className="text-slate-400">
            {' '}
            · {t('notifications.header.scopedTo')}{' '}
            <span className="font-medium">{teacherName}</span>
          </span>
        )}
      </p>
    </header>
  );
}
