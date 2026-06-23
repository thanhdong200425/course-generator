import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authService } from '../../services/auth.service';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { storage } from '../../utils/storage.utils';
import type { User } from '../../types';

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

type NavId = 'analytics' | 'tests' | 'grades' | 'settings';

interface NavItem {
  id: NavId;
  labelKey: string;
  icon: React.ReactNode;
}

const NAV: NavItem[] = [
  {
    id: 'analytics', labelKey: 'studentNav.analytics',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
        <path d="M3 9.5l2.5-3 2 2.5 3.5-4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'tests', labelKey: 'studentNav.myTests',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="2" y="1.5" width="10" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5 5h4M5 7.5h4M5 10h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'grades', labelKey: 'studentNav.grades',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 1l1.5 4H13l-3.5 2.5 1.4 4.3L7 9.1 3.1 11.8 4.5 7.5 1 5h4.5L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'settings', labelKey: 'studentNav.settings',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.3" />
        <path d="M7 1v1.4M7 11.6V13M1 7h1.4M11.6 7H13M3 3l1 1M10 10l1 1M3 11l1-1M10 4l1-1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
];

interface Props {
  activeNav: NavId;
  onNav: (id: NavId) => void;
  children: React.ReactNode;
}

const SD_COLLAPSED_KEY = 'student_sidebar_collapsed';

export const StudentDashboardLayout: React.FC<Props> = ({ activeNav, onNav, children }) => {
  const { t } = useTranslation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => storage.get<boolean>(SD_COLLAPSED_KEY) ?? false,
  );
  const profileRef = useRef<HTMLDivElement>(null);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      storage.set(SD_COLLAPSED_KEY, next);
      return next;
    });
  };

  useEffect(() => {
    const cached = storage.get<User>('graduation_current_user');
    if (cached) {
      setUser(cached);
      return;
    }
    authService.getProfile().then((data) => {
      if (data) setUser(data);
    });
  }, []);

  useEffect(() => {
    if (!profileOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [profileOpen]);

  const displayName = user?.name?.trim() || t('roles.student');
  const initials = getInitials(displayName);

  const handleLogout = () => {
    setProfileOpen(false);
    authService.logout();
  };

  return (
    <div className="sd-app">
      <div className={`sd-sidebar-shell${collapsed ? ' sd-sidebar-collapsed' : ''}`}>
        <aside className="sd-sidebar">
          <div className="sd-sidebar-brand">
            <div className="sd-sidebar-brand-mark">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M10 2L3 6v8l7 4 7-4V6L10 2z" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M10 2v12M3 6l7 4 7-4" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="sd-sidebar-brand-name">{t('brand.name')}</span>
          </div>

          <nav className="sd-sidebar-nav">
            <div className="sd-sidebar-section-label">{t('studentNav.sectionOverview')}</div>
            {NAV.map(item => (
              <div
                key={item.id}
                className={`sd-sidebar-item${item.id === activeNav ? ' sd-sidebar-item-active' : ''}`}
                onClick={() => onNav(item.id)}
                title={collapsed ? t(item.labelKey) : undefined}
              >
                {item.icon}
                <span className="sd-sidebar-item-label">{t(item.labelKey)}</span>
              </div>
            ))}
          </nav>

          <div className="sd-sidebar-divider" />

          <div className="sd-sidebar-profile-wrap" ref={profileRef}>
            <button
              type="button"
              className="sd-sidebar-profile"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              title={collapsed ? displayName : undefined}
            >
              <div className="sd-sidebar-avatar">{initials}</div>
              <div className="sd-sidebar-profile-text">
                <div className="sd-sidebar-profile-name">{displayName}</div>
                <div className="sd-sidebar-profile-role">{t('roles.student')}</div>
              </div>
            </button>

            {profileOpen && (
              <div className="sd-sidebar-profile-menu" role="menu">
                <LanguageSwitcher tone="dark" />
                <div className="sd-sidebar-menu-divider" />
                <button
                  type="button"
                  className="sd-sidebar-logout-btn"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path
                      d="M5 2H3.5A1.5 1.5 0 0 0 2 3.5v7A1.5 1.5 0 0 0 3.5 12H5M9 10l3-3-3-3M12 7H5"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t('auth.logout')}
                </button>
              </div>
            )}
          </div>
        </aside>

        <button
          type="button"
          className="sd-sidebar-toggle"
          onClick={toggleCollapsed}
          aria-label={collapsed ? t('studentDashboard.layout.expandSidebar') : t('studentDashboard.layout.collapseSidebar')}
          aria-pressed={collapsed}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      <main className="sd-main">
        {children}
      </main>
    </div>
  );
};
