import { cn } from '@/utils/cn';

interface AdminToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  'aria-label': string;
  className?: string;
}

export default function AdminToggleSwitch({
  checked,
  onChange,
  'aria-label': ariaLabel,
  className,
}: AdminToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors duration-200',
        checked ? 'bg-[#0485F7]' : 'bg-[#D8DAE0]',
        className,
      )}
    >
      <span
        className={cn(
          'absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-all duration-200',
          checked ? 'left-[20px]' : 'left-[2px]',
        )}
      />
    </button>
  );
}
