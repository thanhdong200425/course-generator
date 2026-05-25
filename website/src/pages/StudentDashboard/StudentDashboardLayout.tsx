import React from 'react';

type NavId = 'analytics' | 'tests' | 'grades' | 'settings';

interface NavItem {
  id: NavId;
  label: string;
  icon: React.ReactNode;
}

const NAV: NavItem[] = [
  {
    id: 'analytics', label: 'Analytics',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
        <path d="M3 9.5l2.5-3 2 2.5 3.5-4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'tests', label: 'My Tests',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="2" y="1.5" width="10" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5 5h4M5 7.5h4M5 10h2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'grades', label: 'Grades',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 1l1.5 4H13l-3.5 2.5 1.4 4.3L7 9.1 3.1 11.8 4.5 7.5 1 5h4.5L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'settings', label: 'Settings',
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

export const StudentDashboardLayout: React.FC<Props> = ({ activeNav, onNav, children }) => {
  return (
    <div className="sd-app">
      <aside className="sd-sidebar">
        <div className="sd-sidebar-brand">
          <div className="sd-sidebar-brand-mark">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 2L3 6v8l7 4 7-4V6L10 2z" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M10 2v12M3 6l7 4 7-4" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sd-sidebar-brand-name">TestMaker</span>
        </div>

        <nav className="sd-sidebar-nav">
          <div className="sd-sidebar-section-label">Overview</div>
          {NAV.map(item => (
            <div
              key={item.id}
              className={`sd-sidebar-item${item.id === activeNav ? ' sd-sidebar-item-active' : ''}`}
              onClick={() => onNav(item.id)}
            >
              {item.icon}
              {item.label}
            </div>
          ))}
        </nav>

        <div className="sd-sidebar-divider" />

        <div className="sd-sidebar-profile">
          <div className="sd-sidebar-avatar">AC</div>
          <div>
            <div className="sd-sidebar-profile-name">Alex Chen</div>
            <div className="sd-sidebar-profile-role">Student</div>
          </div>
        </div>
      </aside>

      <main className="sd-main">
        {children}
      </main>
    </div>
  );
};
