import { useTranslation } from 'react-i18next';
import AdminPageShell from '@/components/admin/AdminPageShell';
import AdminPageHeader from './components/AdminPageHeader';
import AdminAlertsCard from './components/AdminAlertsCard';
import SystemStatusCard from './components/SystemStatusCard';

export default function AdminSettings() {
  const { t } = useTranslation();
  return (
    <AdminPageShell>
      <AdminPageHeader
        title={t('adminSettings.title')}
        description={t('adminSettings.description')}
      />

      <div className="flex flex-col gap-5">
        <AdminAlertsCard />
        <SystemStatusCard />
      </div>
    </AdminPageShell>
  );
}
