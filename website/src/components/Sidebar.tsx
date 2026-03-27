import React from 'react';
import { NavLink } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { configs } from '../configs';

export const Sidebar: React.FC = () => {
  const menuItems = [
    { label: 'Bảng điều khiển', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Ngân hàng câu hỏi', path: '/questions', icon: <BankIcon /> },
    { label: 'Hồ sơ', path: '/profile', icon: <ProfileIcon /> },
    { label: 'Cài đặt', path: '/settings', icon: <SettingsIcon /> },
  ];

  return (
    <aside id="sidebar">
      <div id="sidebar-logo-row">
        <div id="sidebar-logo-wrapper">
          <div id="sidebar-logo-icon">
            <LogoIcon />
          </div>
          <div className="overflow-hidden">
            <span className="block text-lg font-bold text-[#001D45] truncate tracking-tight leading-none">{configs.appNameShort}</span>
            <span className="block text-[9px] text-gray-400 uppercase tracking-widest font-bold mt-1">Scholar Portal</span>
          </div>
        </div>
      </div>

      <nav id="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              sidebar-nav-link
              ${isActive ? 'sidebar-nav-link-active' : 'sidebar-nav-link-inactive'}
            `}
          >
            {item.icon}
            <span>{item.label}</span>
            <span className="sidebar-active-dot" />
          </NavLink>
        ))}
      </nav>

      <div id="sidebar-footer">
        <button id="sidebar-support-btn">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          Hỗ trợ
        </button>
        <button 
          id="sidebar-logout-btn"
          onClick={() => authService.logout()}
        >
          <LogoutIcon />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
};

// Simple SVG Icons
const LogoIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
    <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
  </svg>
);

const DashboardIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7"></rect>
    <rect x="14" y="3" width="7" height="7"></rect>
    <rect x="14" y="14" width="7" height="7"></rect>
    <rect x="3" y="14" width="7" height="7"></rect>
  </svg>
);

const BankIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M2 20h20M5 20V8m14 12V8M9 20V8m6 12V8M3 8l9-5 9 5"></path>
  </svg>
);

const ProfileIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

const LogoutIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"></path>
  </svg>
);
