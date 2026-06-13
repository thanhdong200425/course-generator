import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface AdminSettingsCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function AdminSettingsCard({
  title,
  description,
  children,
  className,
}: AdminSettingsCardProps) {
  return (
    <section
      className={cn(
        'rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)]',
        className,
      )}
    >
      <div className="mb-5">
        <h2 className="font-['Work_Sans'] text-base font-bold tracking-[-0.2px] text-[#111218]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#8A8D96]">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
