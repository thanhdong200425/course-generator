import type { CreditStatus } from '../types';

const CONFIG: Record<CreditStatus, { wrap: string; dot: string; label: string }> = {
  ok: { wrap: 'bg-[rgba(0,188,125,0.10)] text-[#00BC7D]', dot: '#00BC7D', label: 'Active' },
  warning: { wrap: 'bg-[rgba(245,158,11,0.12)] text-[#F59E0B]', dot: '#F59E0B', label: 'Warning' },
  blocked: { wrap: 'bg-[rgba(239,68,68,0.10)] text-[#EF4444]', dot: '#EF4444', label: 'Blocked' },
};

export default function CreditStatusBadge({ status }: { status: CreditStatus }) {
  const cfg = CONFIG[status] ?? CONFIG.ok;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.3px] px-[7px] py-0.5 rounded-[20px] ${cfg.wrap}`}
    >
      <span className="w-[5px] h-[5px] rounded-full shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}
