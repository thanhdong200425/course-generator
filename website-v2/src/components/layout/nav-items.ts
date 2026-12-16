import type { IconComponent } from "@/components/icons"
import { BarChart3, Bell, FileText, LayoutDashboard, Presentation, Settings, TaskAdd } from "@/components/icons"

export interface NavItem {
  /** i18n key of the label. */
  labelKey: string
  path: string
  icon: IconComponent
  /** Other paths that also mark this item as active (detail pages). */
  alsoActiveOn?: string[]
}

export interface NavSection {
  titleKey: string
  items: NavItem[]
}

// Same pages and i18n keys as the old sidebar (website/src/components/Sidebar.tsx).
// Two changes: "Exams" and "Slides" are flat items (no "Generated content" group),
// and Profile moved to the account menu at the bottom of the sidebar.
export const NAV_SECTIONS: NavSection[] = [
  {
    titleKey: "sidebar.sectionMain",
    items: [
      { labelKey: "nav.dashboard", path: "/dashboard", icon: LayoutDashboard },
      {
        labelKey: "nav.uploadHub",
        path: "/upload-hub",
        icon: TaskAdd,
        alsoActiveOn: ["/create-exam", "/generating", "/loading", "/review", "/results", "/slide-review"],
      },
      { labelKey: "nav.generatedExams", path: "/generated-exams", icon: FileText, alsoActiveOn: ["/exams/"] },
      { labelKey: "nav.generatedSlides", path: "/generated-slides", icon: Presentation, alsoActiveOn: ["/slide-decks/"] },
      { labelKey: "nav.results", path: "/analytics", icon: BarChart3 },
    ],
  },
  {
    titleKey: "sidebar.sectionSettings",
    items: [
      { labelKey: "nav.notification", path: "/notifications", icon: Bell },
      { labelKey: "nav.settings", path: "/settings", icon: Settings },
    ],
  },
]

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.path || pathname.startsWith(`${item.path}/`)) return true
  return item.alsoActiveOn?.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p)) ?? false
}
