import { cn } from '@/utils/cn';
import CreditStatusBadge from './CreditStatusBadge';
import { getStatus, initials } from '../utils';
import type { Teacher } from '../types';

interface TeacherListItemProps {
  teacher: Teacher;
  alertPct: number;
  selected: boolean;
  onClick: () => void;
}

export default function TeacherListItem({ teacher, alertPct, selected, onClick }: TeacherListItemProps) {
  const pct = Math.min((teacher.used / teacher.quota) * 100, 100);
  const status = getStatus(teacher.used, teacher.quota, alertPct);
  const barClr = status === 'blocked' ? '#EF4444' : status === 'warning' ? '#F59E0B' : '#00BC7D';
  const credClr = status === 'blocked' ? '#EF4444' : status === 'warning' ? '#F59E0B' : '#5C5E64';

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-[11px] px-4 py-[11px] cursor-pointer transition-colors duration-100 border-b border-[#E4E5E9]',
        selected ? 'bg-[rgba(4,133,247,0.05)]' : 'hover:bg-[#F8F9FB]',
      )}
    >
      <div
        className="w-9 h-9 rounded-full grid place-items-center text-[12px] font-bold text-white shrink-0"
        style={{ background: teacher.clr }}
      >
        {initials(teacher.name)}
      </div>
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            'text-[13px] font-semibold truncate mb-px',
            selected ? 'text-[#0485F7]' : 'text-[#111218]',
          )}
        >
          {teacher.name}
        </div>
        <div className="text-[11px] text-[#8A8D96] truncate">{teacher.email}</div>
      </div>
      <div className="flex flex-col items-end gap-[5px] shrink-0">
        <span className="text-[11.5px] font-semibold" style={{ color: credClr }}>
          {teacher.used}/{teacher.quota}
        </span>
        <div className="w-[52px] h-1 bg-[#E4E5E9] rounded overflow-hidden">
          <div className="h-full rounded" style={{ width: `${pct}%`, background: barClr }} />
        </div>
        <CreditStatusBadge status={status} />
      </div>
    </div>
  );
}
