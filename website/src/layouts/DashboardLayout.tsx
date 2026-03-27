import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { authService } from '../services/auth.service';
import type { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    authService.getProfile().then(data => {
      if (data) setUser(data);
    });
  }, []);

  const handleLogout = () => {
    authService.logout();
  };
  return (
    <div
      id="dashboard-layout"
      style={{
        backgroundImage: 'linear-gradient(157deg, #eef2ff 6%, #f1f5f9 50%, #e8edf5 94%)',
      }}
    >
      <Sidebar />
      <div id="dashboard-main-column">
        <header id="dashboard-header">
          <div id="dashboard-search-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <SearchIcon />
            </span>
            <input 
              id="dashboard-search-input"
              type="text" 
              placeholder="Tìm kiếm đề thi hoặc câu hỏi..."
            />
          </div>
          <div id="dashboard-header-right">
            <div className="flex items-center gap-2">
              <button className="relative p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                <BellIcon />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-blue-500" />
              </button>
              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                <HelpIcon />
              </button>
            </div>
            <div className="h-6 w-px bg-gray-100 mx-2"></div>
            <div id="dashboard-profile-trigger" className="group relative">
              <div className="text-right">
                <p className="text-xs font-bold text-gray-900 leading-none mb-1">
                  {user?.name || 'Đang tải...'}
                </p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                  Giảng viên
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                {(user?.name || 'G')[0].toUpperCase()}
              </div>

              {/* Logout Popover */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2">
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </header>
        <main id="dashboard-main-content">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const SearchIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const BellIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const HelpIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"></path>
  </svg>
);
