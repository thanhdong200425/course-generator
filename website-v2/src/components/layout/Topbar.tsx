import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Bell, PanelLeft } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import { ThemeMenu } from "./ThemeMenu"

/**
 * Sticky top bar. It floats over the page when the page scrolls, so it uses glass (blur + see-through).
 * Content cards stay solid.
 */
export function Topbar() {
  const { t } = useTranslation()
  const { toggleSidebar } = useSidebar()

  return (
    <header className="sticky top-0 z-[5] flex h-16 items-center gap-2 bg-background/80 pr-4 pl-3 backdrop-blur-md md:px-6">
      {/* Mobile only: opens the sidebar sheet. On desktop the toggle lives in the sidebar header (SidebarToggle). */}
      <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleSidebar} aria-label={t("shell.toggleSidebar")}>
        <PanelLeft className="size-5" aria-hidden />
      </Button>
      <div className="flex-1" />
      <Button variant="ghost" size="icon" asChild>
        <Link to="/notifications" aria-label={t("nav.notification")}>
          <Bell className="size-5" aria-hidden />
        </Link>
      </Button>
      <ThemeMenu />
    </header>
  )
}
