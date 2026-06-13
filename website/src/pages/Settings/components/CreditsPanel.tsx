import { Skeleton } from '@heroui/react';
import { useTeacherCreditSummaryQuery } from '@/services/teacher-credits.service';
import SettingsSection from './SettingsSection';
import CreditUsageBar from './CreditUsageBar';

export default function CreditsPanel() {
  const { data, isLoading, isError, error } = useTeacherCreditSummaryQuery();

  return (
    <SettingsSection
      title="AI Credits"
      description="Monthly token quota for the exam generation pipeline. Quota is assigned by administrators."
    >
      {isLoading && <CreditsPanelSkeleton />}
      {!isLoading && isError && (
        <CreditsPanelError
          message={error?.message ?? 'Could not load your credit quota.'}
        />
      )}
      {!isLoading && !isError && data && <CreditUsageBar credit={data} />}
    </SettingsSection>
  );
}

function CreditsPanelSkeleton() {
  return (
    <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40 rounded-md" />
          <Skeleton className="h-3 w-56 rounded-md" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-2.5 w-full rounded-full" />
      <Skeleton className="mt-2 h-3 w-72 rounded-md" />
    </div>
  );
}

function CreditsPanelError({
  message = 'Could not load your credit quota. Please try again later.',
}: {
  message?: string;
}) {
  return (
    <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-error">
      {message}
    </p>
  );
}
