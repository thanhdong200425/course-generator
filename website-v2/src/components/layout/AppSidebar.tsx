import { NavLink, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { BrandMark } from "@/components/common/BrandMark"
import { SPRING } from "@/lib/motion"
import { NAV_SECTIONS, isNavItemActive } from "./nav-items"
import { UserMenu } from "./UserMenu"
import { SidebarToggle } from "./SidebarToggle"

/**
 * Floating, rounded sidebar (layout "A", rounded like the rail of layout "C").
 * Collapsed, it becomes a rail of icons. The active item has a blue pill that slides between items.
 */
export function AppSidebar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const collapsed = state === "collapsed" && !isMobile

  return (
    <Sidebar collapsible="icon" variant="floating">
      <SidebarHeader className="px-3 pt-5 pb-3">
        {collapsed ? (
          // Collapsed rail: the logo is the expand button.
          <div className="flex justify-center">
            <SidebarToggle collapsed />
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <BrandMark className="flex-1 px-1" />
            {/* On mobile the sidebar is a sheet: this button closes it. */}
            <SidebarToggle collapsed={false} />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="gap-3 px-1">
        {NAV_SECTIONS.map((section) => (
          <SidebarGroup key={section.titleKey}>
            <SidebarGroupLabel className="px-3.5 font-bold tracking-wide uppercase">{t(section.titleKey)}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {section.items.map((item) => {
                  const label = t(item.labelKey)
                  const active = isNavItemActive(item, pathname)
                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton asChild isActive={active} tooltip={label}>
                        <NavLink to={item.path} onClick={() => isMobile && setOpenMobile(false)}>
                          {/* One pill with the same layoutId: motion slides it from the old item to the new one. */}
                          {active && (
                            <motion.span
                              layoutId="nav-active-pill"
                              transition={SPRING}
                              aria-hidden
                              data-nav-pill
                              className="absolute inset-0 -z-10 rounded-full bg-sidebar-primary shadow-[0_3px_0_var(--primary-edge)]"
                            />
                          )}
                          <item.icon aria-hidden />
                          <span>{label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3">
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  )
}
