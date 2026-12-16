import { useTranslation } from "react-i18next"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useSidebar } from "@/components/ui/sidebar"

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)
const SHORTCUT = IS_MAC ? "⌘B" : "Ctrl+B"

/**
 * The collapse / expand button inside the sidebar header (like ChatGPT and Linear).
 * - Open: a small icon button at the right of the logo.
 * - Collapsed: the logo itself. On hover or focus it changes to the "expand" icon.
 * The shortcut (⌘B / Ctrl+B) comes from SidebarProvider.
 */
export function SidebarToggle({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation()
  const { toggleSidebar, isMobile } = useSidebar()
  const label = collapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")

  const button = (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label={label}
      aria-keyshortcuts={IS_MAC ? "Meta+B" : "Control+B"}
      className="group/toggle relative shrink-0 text-muted-foreground hover:text-foreground"
    >
      {collapsed ? (
        <>
          {/* The logo, hidden on hover/focus. */}
          <span className="grid size-10 place-items-center rounded-2xl bg-card shadow-card transition-opacity duration-150 group-hover/toggle:opacity-0 group-focus-visible/toggle:opacity-0">
            <img src="/favicon-48.png" alt="" className="size-6 object-contain" />
          </span>
          <PanelLeftOpen
            aria-hidden
            className="absolute size-5 opacity-0 transition-opacity duration-150 group-hover/toggle:opacity-100 group-focus-visible/toggle:opacity-100"
          />
        </>
      ) : (
        <PanelLeftClose aria-hidden className="size-5" />
      )}
    </Button>
  )

  // Mobile: no tooltip. The sheet focuses this button when it opens, and the tooltip would cover the logo.
  // The keyboard shortcut does not matter there either.
  if (isMobile) return button

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">
        {label} <span className="ml-1 opacity-70">{SHORTCUT}</span>
      </TooltipContent>
    </Tooltip>
  )
}
