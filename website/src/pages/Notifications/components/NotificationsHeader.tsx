interface NotificationsHeaderProps {
  teacherName?: string;
}

export default function NotificationsHeader({
  teacherName,
}: NotificationsHeaderProps) {
  return (
    <header>
      <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
      <p className="mt-1 text-sm text-slate-500">
        Recent updates from your exams, sessions, and AI pipeline
        {teacherName && (
          <span className="text-slate-400">
            {' '}
            · scoped to <span className="font-medium">{teacherName}</span>
          </span>
        )}
      </p>
    </header>
  );
}
