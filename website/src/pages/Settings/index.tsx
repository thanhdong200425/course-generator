import { DashboardLayout } from '@/layouts/DashboardLayout';
import CreditsPanel from './components/CreditsPanel';
import ActivityVisibilityPanel from './components/ActivityVisibilityPanel';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl pb-12">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            AI usage quota and what appears on your Notifications feed
          </p>
        </header>

        <div className="flex flex-col gap-6">
          <CreditsPanel />
          <ActivityVisibilityPanel />
        </div>
      </div>
    </DashboardLayout>
  );
}
