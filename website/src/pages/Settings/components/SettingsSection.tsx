import type { ReactNode } from 'react';
import { Card } from '@heroui/react';
import { cn } from '@/utils/cn';

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function SettingsSection({
  title,
  description,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <Card className={cn('border border-gray-100 bg-white shadow-sm', className)}>
      <Card.Content className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
        {children}
      </Card.Content>
    </Card>
  );
}
