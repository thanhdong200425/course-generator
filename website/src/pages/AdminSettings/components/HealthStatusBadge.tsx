import type { ServiceHealthStatus } from '@/types/dtos/admin-health.dto';

const CONFIG: Record<
  ServiceHealthStatus,
  { wrap: string; dot: string; label: string }
> = {
  ok: { wrap: 'bg-[rgba(0,188,125,0.10)] text-[#00BC7D]', dot: '#00BC7D', label: 'OK' },
  down: { wrap: 'bg-[rgba(239,68,68,0.10)] text-[#EF4444]', dot: '#EF4444', label: 'Down' },
};

export default function HealthStatusBadge({ status }: { status: ServiceHealthStatus }) {
  const cfg = CONFIG[status] ?? CONFIG.down;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[20px] px-[7px] py-0.5 text-[10px] font-bold tracking-[0.3px] ${cfg.wrap}`}
    >
      <span className="h-[5px] w-[5px] shrink-0 rounded-full" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}
