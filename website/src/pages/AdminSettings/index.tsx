import AdminPageShell from '@/components/admin/AdminPageShell';
import AdminPageHeader from './components/AdminPageHeader';
import AdminAlertsCard from './components/AdminAlertsCard';
import SystemStatusCard from './components/SystemStatusCard';

export default function AdminSettings() {
  return (
    <AdminPageShell>
      <AdminPageHeader
        title="Settings"
        description="Admin alerts and platform health"
      />

      <div className="flex flex-col gap-5">
        <AdminAlertsCard />
        <SystemStatusCard />
      </div>
    </AdminPageShell>
  );
}
