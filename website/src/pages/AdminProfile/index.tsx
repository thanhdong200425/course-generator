import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AdminPageShell from '@/components/admin/AdminPageShell';
import {
  adminAuthService,
  useAdminMeQuery,
} from '@/services/admin-auth.service';
import type { AdminUser } from '@/types';
import AdminPageHeader from '@/pages/AdminSettings/components/AdminPageHeader';
import ProfilePanel from './components/ProfilePanel';

export default function AdminProfile() {
  const { t } = useTranslation();
  const cachedAdmin = adminAuthService.getAdminUser();
  const { data, isLoading, isError } = useAdminMeQuery();
  const [localAdmin, setLocalAdmin] = useState<AdminUser | null>(null);
  const admin = localAdmin ?? data ?? cachedAdmin;
  const showLoading = isLoading && !cachedAdmin;

  return (
    <AdminPageShell>
      <AdminPageHeader
        title={t('adminProfile.title')}
        description={t('adminProfile.description')}
      />

      {isError && !cachedAdmin && (
        <p className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[12.5px] text-[#EF4444]">
          {t('adminProfile.loadError')}
        </p>
      )}

      <ProfilePanel
        admin={admin}
        isLoading={showLoading}
        onProfileUpdated={setLocalAdmin}
      />
    </AdminPageShell>
  );
}
