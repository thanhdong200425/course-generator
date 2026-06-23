import { Button, Spinner } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { useAdminHealthQuery } from '@/services/admin-health.service';
import AdminSettingsCard from './AdminSettingsCard';
import HealthStatusBadge from './HealthStatusBadge';
import SettingsRow from './SettingsRow';

function formatCheckedAt(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function SystemStatusCard() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isFetching } = useAdminHealthQuery();

  return (
    <AdminSettingsCard
      title={t('adminSettings.system.title')}
      description={t('adminSettings.system.description')}
    >
      {isLoading && (
        <div className="flex items-center gap-2 py-4 text-[13px] text-[#8A8D96]">
          <Spinner size="sm" />
          {t('adminSettings.system.checking')}
        </div>
      )}

      {isError && !isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3">
          <p className="text-[13px] text-[#B91C1C]">{t('adminSettings.system.loadError')}</p>
          <Button size="sm" variant="outline" onPress={() => refetch()}>
            {t('adminSettings.system.retry')}
          </Button>
        </div>
      )}

      {data && (
        <dl className="divide-y divide-[#F0F1F3]">
          <SettingsRow
            label={t('adminSettings.system.services.postgresql')}
            value={<HealthStatusBadge status={data.services.postgresql} />}
          />
          <SettingsRow
            label={t('adminSettings.system.services.qdrant')}
            value={<HealthStatusBadge status={data.services.qdrant} />}
          />
          <SettingsRow
            label={t('adminSettings.system.services.pipeline')}
            value={<HealthStatusBadge status={data.services.pipeline} />}
          />
        </dl>
      )}

      {data && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-[#8A8D96]">
            {t('adminSettings.system.lastChecked', {
              time: formatCheckedAt(data.checkedAt),
            })}
          </p>
          <Button
            size="sm"
            variant="outline"
            onPress={() => refetch()}
            isDisabled={isFetching}
          >
            {isFetching
              ? t('adminSettings.system.refreshing')
              : t('adminSettings.system.refreshNow')}
          </Button>
        </div>
      )}
    </AdminSettingsCard>
  );
}
