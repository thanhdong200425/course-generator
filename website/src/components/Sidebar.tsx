import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Popover } from "@heroui/react";
import { LanguageSwitcher } from "./common/LanguageSwitcher";
import type { User } from "../types";

interface SidebarProps {
  collapsed?: boolean;
  user?: User | null;
  onLogout?: () => void;
}

type NavLeaf = {
  label: string;
  path: string;
  icon: React.ReactNode;
  hasChevron?: boolean;
};

type NavGroup = {
  label: string;
  icon: React.ReactNode;
  children: NavLeaf[];
};

type NavItem = NavLeaf | NavGroup;

type NavSection = {
  title: string;
  items: NavItem[];
};

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  user,
  onLogout,
}) => {
  const { t } = useTranslation();
  const location = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const sections: NavSection[] = [
    {
      title: t("sidebar.sectionMain"),
      items: [
        { label: t("nav.dashboard"), path: "/dashboard", icon: <HomeIcon /> },
        { label: t("nav.uploadHub"), path: "/upload-hub", icon: <UploadHubIcon /> },
        {
          label: t("nav.generatedContent"),
          icon: <LayersIcon />,
          children: [
            {
              label: t("nav.generatedExams"),
              path: "/generated-exams",
              icon: <BankIcon />,
            },
            {
              label: t("nav.generatedSlides"),
              path: "/generated-slides",
              icon: <PresentationIcon />,
            },
          ],
        },
        { label: t("nav.results"), path: "/analytics", icon: <BarChartIcon /> },
        { label: t("nav.profile"), path: "/profile", icon: <ProfileIcon /> },
      ],
    },
    {
      title: t("sidebar.sectionSettings"),
      items: [
        {
          label: t("nav.notification"),
          path: "/notifications",
          icon: <NotificationIcon />,
        },
        {
          label: t("nav.settings"),
          path: "/settings",
          icon: <SettingsIcon />,
          hasChevron: true,
        },
      ],
    },
  ];

  return (
    <aside id="sidebar" className={collapsed ? "sidebar-collapsed" : ""}>
      <div id="sidebar-logo-row">
        <div id="sidebar-logo-wrapper">
          <div id="sidebar-logo-icon">
            <img
              src="/favicon-48.png"
              alt={t("brand.name")}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="sidebar-brand-text overflow-hidden">
            <span className="block text-lg font-bold text-[#001D45] truncate tracking-tight leading-none">
              {t("brand.name")}
            </span>
            <span className="block text-[9px] text-gray-400 uppercase tracking-widest font-bold mt-1">
              {t("brand.tagline")}
            </span>
          </div>
        </div>
      </div>

      <nav id="sidebar-nav">
        {sections.map((section) => (
          <div key={section.title} className="sidebar-nav-section">
            <h4 className="sidebar-section-label">{section.title}</h4>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                if ("children" in item) {
                  // Collapsed icon-rail: surface children as individual links
                  if (collapsed) {
                    return item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        title={child.label}
                        className={({ isActive }) => `
                          sidebar-nav-link
                          ${isActive ? "sidebar-nav-link-active" : "sidebar-nav-link-inactive"}
                        `}
                      >
                        {child.icon}
                        <span className="sidebar-nav-label flex-1">{child.label}</span>
                      </NavLink>
                    ));
                  }

                  const childActive = item.children.some(
                    (child) => location.pathname === child.path
                  );
                  const isOpen = openGroups[item.label] ?? childActive;

                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenGroups((prev) => ({
                            ...prev,
                            [item.label]: !isOpen,
                          }))
                        }
                        className={`sidebar-nav-link sidebar-nav-group-toggle ${
                          childActive
                            ? "sidebar-nav-group-active"
                            : "sidebar-nav-link-inactive"
                        }`}
                      >
                        {item.icon}
                        <span className="sidebar-nav-label flex-1 text-left">
                          {item.label}
                        </span>
                        <ChevronDownIcon
                          className={isOpen ? "sidebar-chevron-open" : ""}
                        />
                      </button>
                      {isOpen && (
                        <div className="sidebar-subnav">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              className={({ isActive }) => `
                                sidebar-nav-link sidebar-subnav-link
                                ${isActive ? "sidebar-nav-link-active" : "sidebar-nav-link-inactive"}
                              `}
                            >
                              {child.icon}
                              <span className="sidebar-nav-label flex-1">
                                {child.label}
                              </span>
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => `
                      sidebar-nav-link
                      ${isActive ? "sidebar-nav-link-active" : "sidebar-nav-link-inactive"}
                    `}
                  >
                    {item.icon}
                    <span className="sidebar-nav-label flex-1">{item.label}</span>
                    {item.hasChevron && <ChevronDownIcon />}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div id="sidebar-footer">
        <Popover>
          <Popover.Trigger
            className="sidebar-profile-trigger"
            title={collapsed ? user?.name || t("common.loading") : undefined}
          >
            <div className="sidebar-avatar">
              {(user?.name || "G")[0].toUpperCase()}
            </div>
            {!collapsed && (
              <>
                <div className="sidebar-profile-info">
                  <p className="sidebar-profile-name">
                    {user?.name || t("common.loading")}
                  </p>
                  <p className="sidebar-profile-role">
                    {t("roles.instructor")}
                  </p>
                </div>
                <ChevronDownIcon className="sidebar-chevron-open" />
              </>
            )}
          </Popover.Trigger>
          <Popover.Content
            placement="top start"
            className="sidebar-profile-popover"
          >
            <Popover.Dialog className="outline-none">
              <LanguageSwitcher tone="light" />
              <div className="my-1 h-px bg-gray-100" />
              <button
                onClick={onLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <LogoutIcon />
                {t("auth.logout")}
              </button>
            </Popover.Dialog>
          </Popover.Content>
        </Popover>

        <div className="theme-toggle-wrapper">
          <button
            onClick={() => setTheme("light")}
            title={collapsed ? t("sidebar.themeLight") : undefined}
            className={`theme-toggle-btn ${theme === "light" ? "theme-toggle-btn-active" : "theme-toggle-btn-inactive"}`}
          >
            <SunIcon />
            <span className="theme-toggle-label">{t("sidebar.themeLight")}</span>
          </button>
          <button
            onClick={() => setTheme("dark")}
            title={collapsed ? t("sidebar.themeDark") : undefined}
            className={`theme-toggle-btn ${theme === "dark" ? "theme-toggle-btn-active" : "theme-toggle-btn-inactive"}`}
          >
            <MoonIcon />
            <span className="theme-toggle-label">{t("sidebar.themeDark")}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

// Icons Based on User Request
const HomeIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const SunIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
);

const MoonIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
);


const BankIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </svg>
);

const LayersIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const PresentationIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 3h20" />
    <path d="M3 3v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V3" />
    <path d="M12 15v6" />
    <path d="M8 21h8" />
  </svg>
);

const UploadHubIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <path d="M8 12h8m-4-4v8" />
  </svg>
);

const BarChartIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

const ProfileIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const NotificationIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const SettingsIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

const LogoutIcon = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const ChevronDownIcon = ({ className = "" }: { className?: string }) => (
  <svg
    className={`sidebar-chevron w-4 h-4 text-slate-400 ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);
