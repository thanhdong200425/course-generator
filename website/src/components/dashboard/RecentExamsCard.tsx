import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StatusChip } from '../common/StatusChip';
import type { TeacherDashboardRecentExam } from '../../types/dtos/teacher-dashboard.dto';

interface RecentExamsCardProps {
  exams: TeacherDashboardRecentExam[];
  onViewAll: () => void;
}

export const RecentExamsCard: React.FC<RecentExamsCardProps> = ({ exams, onViewAll }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleRowClick = (exam: TeacherDashboardRecentExam) => {
    if (exam.status === 'generating') {
      navigate('/generating');
    } else {
      navigate(`/exams/${exam.id}`);
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[15px] font-semibold text-gray-900 tracking-tight">{t('dashboard.recentExams.title')}</p>
          <p className="text-xs text-gray-400 mt-0.5">{t('dashboard.recentExams.subtitle')}</p>
        </div>
        <button
          className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
          onClick={onViewAll}
        >
          {t('dashboard.recentExams.viewAll')}
        </button>
      </div>

      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            {(['exam', 'subject', 'status', 'updated'] as const).map(h => (
              <th
                key={h}
                className="text-left text-[10px] font-medium text-gray-400 uppercase tracking-wider pb-2 border-b border-gray-100"
              >
                {t(`dashboard.recentExams.columns.${h}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {exams.map(exam => (
            <tr
              key={exam.id}
              onClick={() => handleRowClick(exam)}
              className="cursor-pointer hover:bg-gray-50/60 transition-colors"
            >
              <td className="py-3.5 border-b border-gray-50 pr-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ background: exam.thumbColor }}
                  >
                    {exam.subject.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 leading-snug">{exam.title}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{t('dashboard.recentExams.questionsCount', { count: exam.questions })}</p>
                  </div>
                </div>
              </td>
              <td className="py-3.5 border-b border-gray-50 pr-4">
                <span className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                  {exam.subject}
                </span>
              </td>
              <td className="py-3.5 border-b border-gray-50 pr-4">
                <StatusChip status={exam.status} />
              </td>
              <td className="py-3.5 border-b border-gray-50">
                <span className="text-gray-400 text-[12px]">{exam.updated}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
