import { Skeleton } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import type { AdminUser } from '@/types';
import { getInitials, ROLE_STYLE } from '@/pages/AdminUsers/mock';
import ProfileAccountSection from './ProfileAccountSection';
import ProfileSecuritySection from './ProfileSecuritySection';

interface ProfilePanelProps {
  admin: AdminUser | null;
  isLoading: boolean;
  onProfileUpdated: (admin: AdminUser) => void;
}

function formatMemberSince(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ProfilePanel({
  admin,
  isLoading,
  onProfileUpdated,
}: ProfilePanelProps) {
  const { t, i18n } = useTranslation();
  const initials = admin ? getInitials(admin.name) : '—';

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)]">
      <div className="border-b border-[#F0F1F3] px-6 py-6">
        {isLoading && (
          <div className="flex items-center gap-4">
            <Skeleton className="h-[72px] w-[72px] shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48 rounded-md" />
              <Skeleton className="h-4 w-32 rounded-md" />
            </div>
          </div>
        )}

        {!isLoading && !admin && (
          <p className="text-[13px] text-[#8A8D96]">{t('adminProfile.noData')}</p>
        )}

        {!isLoading && admin && (
          <div className="flex flex-wrap items-center gap-5">
            <div
              className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full text-xl font-bold text-white shadow-md"
              style={{ background: ROLE_STYLE.Admin.gradient }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-['Work_Sans'] text-xl font-bold tracking-[-0.3px] text-[#111218]">
                {admin.name}
              </h2>
              <p className="mt-1 text-[13px] text-[#8A8D96]">{admin.email}</p>
              <span className="mt-2 inline-flex rounded-[20px] bg-[rgba(245,158,11,0.12)] px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
                {t('adminProfile.administrator')}
              </span>
            </div>
            {admin.createdAt && (
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.5px] text-[#8A8D96]">
                  {t('adminProfile.memberSince')}
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#111218]">
                  {formatMemberSince(admin.createdAt, i18n.language)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {admin && (
        <>
          <ProfileAccountSection admin={admin} onProfileUpdated={onProfileUpdated} />
          <ProfileSecuritySection />
        </>
      )}
    </section>
  );
}
