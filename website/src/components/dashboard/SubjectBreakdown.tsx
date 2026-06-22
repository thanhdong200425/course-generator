import { useTranslation } from 'react-i18next';
import type { TeacherDashboardSubject } from '../../types/dtos/teacher-dashboard.dto';

interface SubjectBreakdownProps {
  subjects: TeacherDashboardSubject[];
}

export const SubjectBreakdown: React.FC<SubjectBreakdownProps> = ({ subjects }) => {
  const { t } = useTranslation();
  const max = Math.max(...subjects.map(s => s.count));

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-4 h-full">
      <div>
        <p className="text-[15px] font-semibold text-gray-900 tracking-tight">{t('dashboard.subjects.title')}</p>
        <p className="text-xs text-gray-400 mt-0.5">{t('dashboard.subjects.subtitle')}</p>
      </div>
      <div className="flex flex-col gap-3.5">
        {subjects.map(s => (
          <div key={s.name}>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[13px] font-medium text-gray-800">{s.name}</span>
              <span className="text-xs text-gray-400 tabular-nums">{s.count}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${(s.count / max) * 100}%`, background: s.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
