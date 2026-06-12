import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sidebar } from '../components/Sidebar';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';
import { authService } from '../services/auth.service';
import { storage } from '../utils/storage.utils';
import type { User } from '../types';
import { SearchField, Label, Button } from "@heroui/react";

interface LayoutProps {
  children: React.ReactNode;
  backgroundColor?: string;
}

import { useSettings } from '../contexts/SettingsContext';
import { useNeedsAttentionCount } from '../services/teacher-activity.service';
import { BackToTop } from '../components/BackToTop';

const SIDEBAR_COLLAPSED_KEY = 'sidebar_collapsed';
const RAIL_WIDTH = 76;

export const DashboardLayout: React.FC<LayoutProps> = ({ children, backgroundColor }) => {
  const { t } = useTranslation();
  const { toggleSettings } = useSettings();
  const needsAttentionCount = useNeedsAttentionCount();
  const [user, setUser] = useState<User | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isResizing, setIsResizing] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => storage.get<boolean>(SIDEBAR_COLLAPSED_KEY) ?? false,
  );
  const resizingRef = useRef(false);
  const location = useLocation();
  const isUploadHub = location.pathname === '/upload-hub';

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      storage.set(SIDEBAR_COLLAPSED_KEY, next);
      return next;
    });
  }, []);

  const effectiveWidth = collapsed ? RAIL_WIDTH : sidebarWidth;

  useEffect(() => {
    authService.getProfile().then(data => {
      if (data) setUser(data);
    });
  }, []);

  const handleLogout = () => {
    authService.logout();
  };

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    resizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
    resizingRef.current = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (!resizingRef.current) return;

    // Constraints: Min 200px, Max 480px
    let newWidth = e.clientX;
    if (newWidth < 200) newWidth = 200;
    if (newWidth > 480) newWidth = 480;

    setSidebarWidth(newWidth);
  }, []);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }

    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  return (
    <div
      id="dashboard-layout"
      style={{
        background: backgroundColor || 'linear-gradient(157deg, #eef2ff 6%, #f1f5f9 50%, #e8edf5 94%)',
      }}
    >
      <div
        id="sidebar-container"
        style={{
          width: `${effectiveWidth}px`,
          transition: isResizing ? 'none' : 'width 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="relative flex flex-col h-full"
      >
        <Sidebar collapsed={collapsed} />

        {/* Collapse / expand toggle */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          className="sidebar-collapse-toggle"
        >
          <CollapseChevronIcon collapsed={collapsed} />
        </button>

        {/* Resize Handle — only when expanded */}
        {!collapsed && (
          <div
            onMouseDown={startResizing}
            className={`
              absolute top-0 -right-1.5 w-3 h-full cursor-col-resize z-[60] group
              ${isResizing ? 'active-resizing' : ''}
            `}
          >
            <div className="absolute top-0 right-1 w-[2px] h-full bg-transparent group-hover:bg-blue-400/30 transition-colors" />
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-1 py-3 bg-white border border-slate-200 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity ${isResizing ? '!opacity-100 !bg-blue-600 !border-blue-600 text-white' : 'text-slate-400'}`}>
              <ResizeHandleIcon />
            </div>
          </div>
        )}
      </div>

      <div
        id="dashboard-main-column"
        style={{ marginLeft: 0 }} // Flexbox takes care of layout, but we need to ensure Sidebar container has a fixed width
        className="flex-1 flex flex-col h-full"
      >
        <header id="dashboard-header">
          <SearchField name="search" className="w-full max-w-[720px]">
            <Label className="sr-only">{t('header.searchLabel')}</Label>
            <SearchField.Group className="premium-search-field-group">
              <SearchField.SearchIcon className="text-gray-400" />
              <SearchField.Input
                className="premium-search-input"
                placeholder={t('header.searchPlaceholder')}
              />
              <SearchField.ClearButton className="text-gray-400 hover:text-gray-600" />
            </SearchField.Group>
          </SearchField>
          <div id="dashboard-header-right" className="flex items-center">
            {isUploadHub ? (
              <Button 
                onClick={toggleSettings}
                className="bg-blue-600 text-white font-bold px-6 py-2 rounded-xl shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                {t('header.settings')}
              </Button>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Link
                    to="/notifications"
                    aria-label={`Notifications${needsAttentionCount > 0 ? `, ${needsAttentionCount} need attention` : ''}`}
                    className="relative p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                  >
                    <BellIcon />
                    {needsAttentionCount > 0 && (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-blue-500 px-0.5 text-[9px] font-bold text-white">
                        {needsAttentionCount > 9 ? '9+' : needsAttentionCount}
                      </span>
                    )}
                  </Link>
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                    <HelpIcon />
                  </button>
                </div>
                <div className="h-6 w-px bg-gray-100 mx-2"></div>
                <div id="dashboard-profile-trigger" className="group relative flex items-center gap-3 cursor-pointer p-1 rounded-2xl hover:bg-white/40 transition-colors">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-slate-900 leading-tight">
                      {user?.name || t('common.loading')}
                    </p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                      {t('roles.instructor')}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center text-sm font-bold shadow-md border-2 border-white">
                    {(user?.name || 'G')[0].toUpperCase()}
                  </div>

                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2">
                    <LanguageSwitcher tone="light" />
                    <div className="my-1 h-px bg-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                      {t('auth.logout')}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>
        <main id="dashboard-main-content">
          <div className="w-full">
            {children}
          </div>
        </main>
        </div>
      <BackToTop />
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

const CollapseChevronIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }}
  >
    <polyline points="15 18 9 12 15 6"></polyline>
  </svg>
);

const ResizeHandleIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
  </svg>
);
