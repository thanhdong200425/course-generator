import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@heroui/react';
import AdminSidebar from '@/pages/AdminUsers/components/AdminSidebar';
import GlobalSettingsBar from './components/GlobalSettingsBar';
import TeacherListItem from './components/TeacherListItem';
import TeacherDetailPanel from './components/TeacherDetailPanel';
import CreditsEmptyState from './components/CreditsEmptyState';
import { currentMonthLabel, fmtUSD, gradientFor } from './utils';
import type { CallLog, Teacher } from './types';
import {
  useAdminCreditTeachersQuery,
  useCreditSettingsQuery,
  useTeacherCreditLogsQuery,
  useUpdateCreditSettingsMutation,
  useUpdateTeacherQuotaMutation,
} from '@/services/admin-credits.service';

const TEACHERS_KEY = ['admin', 'credits', 'teachers'];
const SETTINGS_KEY = ['admin', 'credits', 'settings'];

export default function AdminCredits() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);

  const {
    data: teacherItems = [],
    isLoading: teachersLoading,
    isError: teachersError,
  } = useAdminCreditTeachersQuery();
  const {
    data: settings,
    isLoading: settingsLoading,
    isError: settingsError,
  } = useCreditSettingsQuery();

  const teachers: Teacher[] = useMemo(
    () => teacherItems.map((t, i) => ({ ...t, clr: gradientFor(i) })),
    [teacherItems],
  );

  const totalSpend = useMemo(
    () => teachers.reduce((s, t) => s + t.cost, 0),
    [teachers],
  );

  const selectedTeacher = teachers.find((t) => t.id === selected) ?? null;

  const { data: logItems = [], isLoading: logsLoading } =
    useTeacherCreditLogsQuery(selected);
  const logs: CallLog[] = useMemo(
    () => logItems.map((l) => ({ ...l, date: new Date(l.createdAt) })),
    [logItems],
  );

  const quotaMutation = useUpdateTeacherQuotaMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TEACHERS_KEY }),
    onError: () => toast.danger(t('adminCredits.errors.updateQuota')),
  });
  const settingsMutation = useUpdateCreditSettingsMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SETTINGS_KEY }),
    onError: () => toast.danger(t('adminCredits.errors.updateSettings')),
  });

  return (
    <div className="flex h-screen overflow-hidden bg-[#F2F3F5]">
      <AdminSidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-8 pt-7 flex items-start justify-between shrink-0">
          <div>
            <h1 className="font-['Work_Sans'] font-bold text-[22px] tracking-[-0.4px] text-[#111218] mb-0.5">
              {t('adminCredits.title')}
            </h1>
            <p className="text-[12.5px] text-[#8A8D96]">
              {t('adminCredits.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-[6px] text-[12px] font-medium bg-[rgba(0,188,125,0.08)] text-[#00BC7D] px-[14px] py-[6px] rounded-lg border border-[rgba(0,188,125,0.18)]">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6.5 3.5v3l1.8 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            {t('adminCredits.monthTotal', {
              month: currentMonthLabel(),
              amount: fmtUSD(totalSpend),
            })}
          </div>
        </div>

        {/* Global settings */}
        <div className="mx-8 mt-[18px] shrink-0">
          {settingsError && (
            <div className="px-4 py-3 rounded-xl text-[13px] text-[#EF4444] bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.2)]">
              {t('adminCredits.errors.loadSettings')}
            </div>
          )}
          {settingsLoading && (
            <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] px-5 py-[13px] text-[12.5px] text-[#8A8D96]">
              {t('adminCredits.loading.settings')}
            </div>
          )}
          {settings && (
            <GlobalSettingsBar
              defQuota={settings.defaultQuota}
              alertPct={settings.alertThresholdPct}
              onDefQuotaChange={(defaultQuota) => settingsMutation.mutate({ defaultQuota })}
              onAlertPctChange={(alertThresholdPct) =>
                settingsMutation.mutate({ alertThresholdPct })
              }
            />
          )}
        </div>

        {/* Two-panel */}
        <div className="flex-1 flex min-h-0 mt-[18px] border-t border-[#E4E5E9]">
          <div className="w-[296px] shrink-0 border-r border-[#E4E5E9] overflow-y-auto bg-white">
            <div className="px-[18px] pt-[13px] pb-[11px] flex items-center justify-between border-b border-[#E4E5E9] sticky top-0 bg-white z-[2]">
              <span className="text-[11px] font-semibold tracking-[0.5px] uppercase text-[#8A8D96]">{t('adminCredits.teacherList.heading')}</span>
              <span className="text-[11px] font-semibold bg-[#F2F3F5] text-[#8A8D96] px-[7px] py-0.5 rounded-[20px]">
                {teachers.length}
              </span>
            </div>

            {teachersError && (
              <div className="m-4 px-4 py-3 rounded-xl text-[13px] text-[#EF4444] bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.2)]">
                {t('adminCredits.errors.loadTeachers')}
              </div>
            )}
            {!teachersError && teachersLoading && (
              <div className="px-[18px] py-6 text-[12.5px] text-[#8A8D96]">{t('adminCredits.loading.teachers')}</div>
            )}
            {!teachersError && !teachersLoading && teachers.length === 0 && (
              <div className="px-[18px] py-6 text-[12.5px] text-[#8A8D96]">{t('adminCredits.teacherList.empty')}</div>
            )}

            {settings &&
              teachers.map((t) => (
                <TeacherListItem
                  key={t.id}
                  teacher={t}
                  alertPct={settings.alertThresholdPct}
                  selected={t.id === selected}
                  onClick={() => setSelected(t.id)}
                />
              ))}
          </div>

          {selectedTeacher && settings ? (
            <TeacherDetailPanel
              key={selectedTeacher.id}
              teacher={selectedTeacher}
              alertPct={settings.alertThresholdPct}
              logs={logs}
              logsLoading={logsLoading}
              onQuotaChange={(quota) =>
                quotaMutation.mutate({ id: selectedTeacher.id, quota })
              }
            />
          ) : (
            <CreditsEmptyState />
          )}
        </div>
      </main>
    </div>
  );
}
