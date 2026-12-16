import { Suspense, useState } from "react"
import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { storage } from "@/utils/storage.utils"
import { AppSidebar } from "./AppSidebar"
import { Topbar } from "./Topbar"
import { PageFallback } from "./PageFallback"

// Same key as the old app, so the choice reads the same way. (localStorage is per origin, so it is not shared.)
const COLLAPSED_KEY = "sidebar_collapsed"

/** Sidebar + top bar + page. Pages render in <Outlet />. */
export function AppShell() {
  const [open, setOpen] = useState(() => !(storage.get<boolean>(COLLAPSED_KEY) ?? false))

  const handleOpenChange = (next: boolean) => {
    storage.set(COLLAPSED_KEY, !next)
    setOpen(next)
  }

  return (
    <SidebarProvider open={open} onOpenChange={handleOpenChange}>
      <AppSidebar />
      {/* min-w-0: lets the page column shrink next to the open sidebar (flex items keep their content width by default). */}
      <SidebarInset className="min-w-0">
        <Topbar />
        <div className="mx-auto w-full max-w-[1160px] px-5 pt-2 pb-16 md:px-10">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
