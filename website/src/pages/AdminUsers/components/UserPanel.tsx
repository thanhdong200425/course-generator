import { Drawer, Avatar, Button, Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import type { AdminUserItem, ActionType } from '../mock';
import { ROLE_STYLE, getInitials } from '../mock';
import { formatRelativeDate, formatShortDate } from '@/helpers/date';

interface UserPanelProps {
  user: AdminUserItem | null;
  open: boolean;
  onClose: () => void;
  onAction: (type: ActionType, user: AdminUserItem) => void;
}

export default function UserPanel({ user, open, onClose, onAction }: UserPanelProps) {
  const { t } = useTranslation();
  if (!user) return null;
  const roleStyle = ROLE_STYLE[user.role];
  const isSuspended = user.status === 'Suspended';

  return (
    <Drawer.Root
      isOpen={open}
      onOpenChange={(v: boolean) => { if (!v) onClose(); }}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog className="!p-0 overflow-y-auto !w-[380px] !max-w-[380px] !rounded-none h-full">
          {/* Head */}
          <div className="pt-[22px] px-[22px] pb-5 border-b border-[#E4E5E9] flex items-start gap-[14px] shrink-0">
            <Avatar.Root
              className="w-[52px] h-[52px] rounded-full shrink-0"
              style={{ background: roleStyle.gradient }}
            >
              <Avatar.Fallback className="bg-transparent text-[17px] font-bold text-white w-full h-full grid place-items-center">
                {getInitials(user.name)}
              </Avatar.Fallback>
            </Avatar.Root>

            <div className="flex-1 min-w-0">
              <div className="font-bold text-[17px] tracking-[-0.3px] text-[#111218]" style={{ fontFamily: "'Work Sans', sans-serif" }}>
                {user.name}
              </div>
              <div className="text-[12.5px] text-[#8A8D96] mt-0.5">{user.email}</div>
              <div className="flex gap-[6px] mt-[10px] flex-wrap">
                <RoleBadge role={user.role} />
                <StatusBadge status={user.status} />
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label={t('adminUsers.panel.close')}
              className="w-[30px] h-[30px] rounded-lg grid place-items-center text-[#8A8D96] shrink-0 cursor-pointer border-none bg-transparent transition-[background,color] duration-[140ms] hover:bg-[#F2F3F5] hover:text-[#111218]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Account Info */}
          <div className="py-[18px] px-[22px] border-b border-[#E4E5E9]">
            <SectionTitle>{t('adminUsers.panel.accountInfo')}</SectionTitle>
            <PanelRow label={t('adminUsers.panel.dateJoined')} value={formatShortDate(user.joined)} />
            <PanelRow label={t('adminUsers.panel.lastActive')} value={formatRelativeDate(user.lastActive)} />
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] text-[#8A8D96]">{t('adminUsers.panel.status')}</span>
              <StatusBadge status={user.status} />
            </div>
          </div>

          {/* Activity (students only) */}
          {user.role === 'Student' && (
            <div className="py-[18px] px-[22px] border-b border-[#E4E5E9]">
              <SectionTitle>{t('adminUsers.panel.activity')}</SectionTitle>
              <PanelRow label={t('adminUsers.panel.testsTaken')} value={String(user.tests)} />
            </div>
          )}

          {/* Actions */}
          <div className="py-[18px] px-[22px] flex flex-col gap-2">
            <div className="text-[10.5px] font-semibold tracking-[0.6px] uppercase text-[#8A8D96] mb-1">{t('adminUsers.panel.actionsTitle')}</div>

            <PanelButton onClick={() => onAction('reset-password', user)}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M7.5 2a5.5 5.5 0 1 0 5.5 5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M10 2.5V5h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('adminUsers.panel.resetPassword')}
            </PanelButton>

            {isSuspended ? (
              <PanelButton variant="success" onClick={() => onAction('activate', user)}>
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M5 7.5l1.8 1.8L10.5 5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('adminUsers.panel.activateAccount')}
              </PanelButton>
            ) : (
              <PanelButton variant="warn" onClick={() => onAction('suspend', user)}>
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M5.5 5.5l4 4M9.5 5.5l-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                {t('adminUsers.panel.suspendAccount')}
              </PanelButton>
            )}

            <PanelButton variant="danger" onClick={() => onAction('delete', user)}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M2.5 4.5h10M5.5 4.5V3h4v1.5M6 7v4.5M9 7v4.5M3.5 4.5l.7 8a1 1 0 0 0 1 .9h4.6a1 1 0 0 0 1-.9l.7-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('adminUsers.panel.deleteAccount')}
            </PanelButton>
          </div>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Root>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10.5px] font-semibold tracking-[0.6px] uppercase text-[#8A8D96] mb-[14px]">
      {children}
    </div>
  );
}

function PanelRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between mb-[9px]">
      <span className="text-[12.5px] text-[#8A8D96]">{label}</span>
      <span className="text-[13px] font-medium text-[#111218]">{value}</span>
    </div>
  );
}

type PanelButtonVariant = 'default' | 'warn' | 'success' | 'danger';

const PANEL_BTN_VARIANTS: Record<PanelButtonVariant, string> = {
  default: 'text-[#5C5E64] border-[#E4E5E9] bg-white hover:bg-[#F2F3F5] hover:border-[#C4C5C9] hover:text-[#111218]',
  warn:    'text-[#D97706] border-[rgba(245,158,11,0.30)] bg-[rgba(245,158,11,0.03)] hover:bg-[rgba(245,158,11,0.07)] hover:border-[rgba(245,158,11,0.5)]',
  success: 'text-[#00BC7D] border-[rgba(0,188,125,0.30)] bg-[rgba(0,188,125,0.03)] hover:bg-[rgba(0,188,125,0.07)] hover:border-[rgba(0,188,125,0.5)]',
  danger:  'text-[#EF4444] border-[rgba(239,68,68,0.28)] bg-[rgba(239,68,68,0.03)] hover:bg-[rgba(239,68,68,0.07)] hover:border-[rgba(239,68,68,0.45)]',
};

function PanelButton({ children, variant = 'default', onClick }: { children: React.ReactNode; variant?: PanelButtonVariant; onClick: () => void }) {
  return (
    <Button
      onPress={onClick}
      className={`w-full h-10 rounded-[10px] text-[13px] font-medium flex items-center gap-[9px] text-left px-[14px] transition-all duration-[140ms] border-[1.5px] ${PANEL_BTN_VARIANTS[variant]}`}
    >
      {children}
    </Button>
  );
}

const ROLE_CHIP: Record<string, string> = {
  Student: 'bg-[rgba(4,133,247,0.10)] text-[#0485F7]',
  Teacher: 'bg-[rgba(139,92,246,0.10)] text-[#8B5CF6]',
  Admin:   'bg-[rgba(245,158,11,0.10)] text-[#F59E0B]',
};

const STATUS_CHIP: Record<string, string> = {
  Active:    'bg-[rgba(0,188,125,0.10)] text-[#00BC7D]',
  Suspended: 'bg-[rgba(239,68,68,0.08)] text-[#EF4444]',
};

const STATUS_DOT: Record<string, string> = {
  Active:    'bg-[#00BC7D]',
  Suspended: 'bg-[#EF4444]',
};

const ROLE_LABEL_KEY: Record<string, string> = {
  Student: 'adminUsers.role.student',
  Teacher: 'adminUsers.role.teacher',
  Admin:   'adminUsers.role.admin',
};

const STATUS_LABEL_KEY: Record<string, string> = {
  Active:    'adminUsers.status.active',
  Suspended: 'adminUsers.status.suspended',
};

export function RoleBadge({ role }: { role: string }) {
  const { t } = useTranslation();
  const cls = ROLE_CHIP[role] ?? ROLE_CHIP.Student;
  return (
    <Chip size="sm" className={`rounded-[20px] border-none h-[22px] px-[9px] text-[11px] font-semibold ${cls}`}>
      {t(ROLE_LABEL_KEY[role] ?? ROLE_LABEL_KEY.Student)}
    </Chip>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();
  const chipCls = STATUS_CHIP[status] ?? STATUS_CHIP.Active;
  const dotCls  = STATUS_DOT[status]  ?? STATUS_DOT.Active;
  return (
    <Chip size="sm" className={`rounded-[20px] border-none h-[22px] px-[9px] text-[11px] font-semibold gap-[5px] ${chipCls}`}>
      <span className={`w-[5px] h-[5px] rounded-full shrink-0 ${dotCls}`} />
      {t(STATUS_LABEL_KEY[status] ?? STATUS_LABEL_KEY.Active)}
    </Chip>
  );
}
