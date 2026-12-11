import { Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import type { User } from '@/types';
import { useTeacherDashboardQuery } from '@/services/teacher-dashboard.service';

interface ProfileSummaryCardProps {
  user: User;
}

function getStatValue(stats: { label: string; value: string }[], label: string): string {
  return stats.find((s) => s.label === label)?.value ?? '0';
}

export default function ProfileSummaryCard({ user }: ProfileSummaryCardProps) {
  const { t } = useTranslation();
  const isTeacher = user.role !== 'STUDENT';
  const { data: dashboard, isLoading: statsLoading } = useTeacherDashboardQuery({
    enabled: isTeacher,
  });

  const examCount = dashboard
    ? getStatValue(dashboard.stats, 'Total exams')
    : '0';
  const questionCount = dashboard
    ? getStatValue(dashboard.stats, 'Questions generated')
    : '0';

  const roleLabel = user.role === 'STUDENT' ? t('roles.student') : t('roles.instructor');

  return (
    <Card id="profile-avatar-card">
      <Card.Content>
        <div id="profile-avatar-box">
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=128&background=0056D2&color=fff`}
            alt={user.name}
          />
        </div>
        <h3 className="mb-1 text-xl font-bold text-gray-900">{user.name}</h3>
        <p className="mb-6 text-sm font-medium uppercase tracking-widest text-gray-500">
          {roleLabel}
        </p>

        {isTeacher && (
          <div id="profile-stats-row">
            <div className="profile-stat-item">
              <p className="profile-stat-value">
                {statsLoading ? '—' : examCount}
              </p>
              <p className="profile-stat-label">{t('profile.summary.exams')}</p>
            </div>
            <div className="profile-stat-item">
              <p className="profile-stat-value">
                {statsLoading ? '—' : questionCount}
              </p>
              <p className="profile-stat-label">{t('profile.summary.questions')}</p>
            </div>
          </div>
        )}
      </Card.Content>
    </Card>
  );
}
