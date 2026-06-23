import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@heroui/react';
import { cn } from '@/utils/cn';
import {
  loadAdminSidebarCollapsed,
  saveAdminSidebarCollapsed,
} from '@/utils/admin-sidebar.storage';
import { adminAuthService } from '@/services/admin-auth.service';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { getInitials, ROLE_STYLE } from '../mock';

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t } = useTranslation();

  const adminUser = adminAuthService.getAdminUser();
  const footerName = adminUser?.name ?? 'System Admin';
  const footerInitials = getInitials(footerName);

  const [collapsed, setCollapsed] = useState(loadAdminSidebarCollapsed);

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      saveAdminSidebarCollapsed(next);
      return next;
    });
  };

  return (
    <aside
      className={cn(
        'h-full min-h-0 shrink-0 bg-[#0C1220] flex flex-col py-6 relative overflow-hidden',
        'transition-[width,padding] duration-200 ease-out',
        collapsed ? 'w-[68px] px-2' : 'w-[224px] px-[14px]',
      )}
    >
      {/* Radial glow */}
      <div className="absolute w-[260px] h-[260px] rounded-full bg-[radial-gradient(circle,rgba(4,133,247,0.12)_0%,transparent_70%)] -top-[80px] -left-[80px] pointer-events-none" />

      {/* Brand + collapse toggle */}
      <div
        className={cn(
          'flex items-center mb-7 relative z-[1]',
          collapsed ? 'flex-col gap-3 px-0' : 'gap-[9px] px-2',
        )}
      >
        <div className="w-[30px] h-[30px] rounded-lg bg-[#0485F7] grid place-items-center shrink-0 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_3px_8px_rgba(4,133,247,0.36)]">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L3 6v8l7 4 7-4V6L10 2z" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M10 2v12M3 6l7 4 7-4" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>

        {!collapsed && (
          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            <span className="font-semibold text-[13.5px] text-white tracking-[-0.3px] leading-none">TestMaker</span>
            <span className="text-[9px] font-bold tracking-[0.8px] uppercase bg-[rgba(245,158,11,0.20)] text-[#F59E0B] px-[6px] py-[2px] rounded leading-none w-fit">
              {t('adminNav.adminTag')}
            </span>
          </div>
        )}

        <Button
          isIconOnly
          variant="ghost"
          onPress={toggleCollapsed}
          aria-label={collapsed ? t('adminNav.expand') : t('adminNav.collapse')}
          className={cn(
            'min-w-7 w-7 h-7 rounded-lg text-white/50 shrink-0',
            'hover:bg-white/[0.08] hover:text-white/90',
            collapsed && 'mx-auto',
          )}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            className={cn('transition-transform duration-200', collapsed && 'rotate-180')}
          >
            <path
              d="M9 3L5 7l4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      </div>

      {!collapsed && <SectionLabel>{t('adminNav.sectionOverview')}</SectionLabel>}

      <NavItem
        collapsed={collapsed}
        label={t('adminNav.analytics')}
        active={pathname === '/admin/analytics'}
        onClick={() => navigate('/admin/analytics')}
        icon={
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <rect x="1.5" y="8" width="3.5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
            <rect x="5.75" y="5" width="3.5" height="8" rx="1" stroke="currentColor" strokeWidth="1.3" />
            <rect x="10" y="2" width="3.5" height="11" rx="1" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        }
      />

      {!collapsed && <SectionLabel>{t('adminNav.sectionManage')}</SectionLabel>}

      <NavItem
        collapsed={collapsed}
        label={t('adminNav.users')}
        active={pathname === '/admin/users'}
        onClick={() => navigate('/admin/users')}
        icon={
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <circle cx="5.5" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M1 13.5c0-2.5 2-4.5 4.5-4.5S10 11 10 13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="11.5" cy="5" r="2" stroke="currentColor" strokeWidth="1.3" />
            <path d="M10.5 10.5a3.8 3.8 0 0 1 3 3.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        }
      />

      <NavItem
        collapsed={collapsed}
        label={t('adminNav.exams')}
        disabled
        icon={
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <rect x="1.5" y="2" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
            <path d="M4.5 6h6M4.5 8.5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        }
      />

      <div className={cn('h-px bg-white/[0.07] relative z-[1]', collapsed ? 'my-2 mx-1' : 'my-3')} />

      {!collapsed && <SectionLabel>{t('adminNav.sectionAI')}</SectionLabel>}

      <NavItem
        collapsed={collapsed}
        label={t('adminNav.credits')}
        active={pathname === '/admin/credits'}
        onClick={() => navigate('/admin/credits')}
        icon={
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="7.5" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M7.5 2V3.5M7.5 11.5V13M2 7.5H3.5M11.5 7.5H13"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        }
      />

      <div className={cn('h-px bg-white/[0.07] relative z-[1]', collapsed ? 'my-2 mx-1' : 'my-3')} />

      {!collapsed && <SectionLabel>{t('adminNav.sectionSystem')}</SectionLabel>}

      <NavItem
        collapsed={collapsed}
        label={t('adminNav.settings')}
        active={pathname === '/admin/settings'}
        onClick={() => navigate('/admin/settings')}
        icon={
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <circle cx="7.5" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M7.5 1v1.3M7.5 12.7V14M1 7.5h1.3M12.7 7.5H14M2.9 2.9l.95.95M11.15 11.15l.95.95M11.1 2.9l-.95.95M3.85 11.15l-.95.95"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        }
      />

      {/* Footer */}
      <div className="mt-auto relative z-[1]">
        {!collapsed && (
          <div className="mb-1">
            <LanguageSwitcher tone="dark" />
          </div>
        )}
        <div className={cn('h-px bg-white/[0.07]', collapsed ? 'mb-2 mx-1' : 'mb-2')} />
        <button
          type="button"
          title={collapsed ? footerName : undefined}
          onClick={() => navigate('/admin/profile')}
          className={cn(
            'flex w-full items-center rounded-[10px] cursor-pointer hover:bg-white/[0.06] transition-colors text-left',
            collapsed ? 'justify-center p-2' : 'gap-2.5 p-2.5',
          )}
        >
          <div
            className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold text-white shrink-0"
            style={{ background: ROLE_STYLE.Admin.gradient }}
          >
            {footerInitials}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-white/[0.88] tracking-[-0.2px] truncate">
                {footerName}
              </div>
              <div className="text-[11px] text-white/40 mt-px">{t('adminNav.role')}</div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10.5px] font-semibold tracking-[0.7px] text-white/40 uppercase px-[10px] mt-[14px] mb-[4px] relative z-[1]">
      {children}
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  disabled,
  collapsed,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  disabled?: boolean;
  collapsed: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      title={collapsed ? label : undefined}
      onClick={!disabled ? onClick : undefined}
      className={cn(
        'flex items-center rounded-[30px] text-[13px] font-medium relative z-[1]',
        'transition-[color,background,width,padding] duration-150',
        collapsed ? 'justify-center w-10 h-10 mx-auto' : 'gap-2.5 h-9 px-[10px]',
        active && 'text-white bg-white/[0.10] cursor-pointer',
        !active && !disabled && 'text-white/40 cursor-pointer hover:bg-white/[0.06] hover:text-white/[0.88]',
        disabled && 'text-white/40 opacity-[0.38] pointer-events-none cursor-default',
      )}
    >
      <span className="shrink-0 grid place-items-center">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </div>
  );
}
