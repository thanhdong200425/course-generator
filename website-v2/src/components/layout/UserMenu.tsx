import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ChevronsUpDown, LogOut, UserRound } from "@/components/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { useCurrentUser } from "@/hooks/use-current-user"
import { authService } from "@/services/auth.service"
import { SUPPORTED_LANGUAGES } from "@/i18n"
import { useMotionPreference } from "@/components/theme/motion-preference"

/** Account menu at the bottom of the sidebar: profile, language, sign out. */
export function UserMenu() {
  const { t, i18n } = useTranslation()
  const { isMobile } = useSidebar()
  const { data: user } = useCurrentUser()
  const name = user?.name ?? t("common.loading")
  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase()
  const { reduced, setReduced } = useMotionPreference()
  const language = (i18n.resolvedLanguage ?? i18n.language ?? "en").split("-")[0]

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="h-14 rounded-3xl px-2" tooltip={name}>
              <Avatar className="size-10">
                {user?.avatar && <AvatarImage src={user.avatar} alt="" />}
                <AvatarFallback className="bg-accent font-bold text-accent-foreground">{initial}</AvatarFallback>
              </Avatar>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate font-bold text-foreground">{name}</span>
                <span className="truncate text-xs font-medium text-muted-foreground">{t("roles.instructor")}</span>
              </span>
              <ChevronsUpDown className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" aria-hidden />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" sideOffset={8} className="min-w-56">
            <DropdownMenuLabel className="truncate">{user?.email ?? name}</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <UserRound aria-hidden />
                {t("nav.profile")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{t("language.label")}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={language} onValueChange={(code) => i18n.changeLanguage(code)}>
              {SUPPORTED_LANGUAGES.map((code) => (
                <DropdownMenuRadioItem key={code} value={code}>
                  {t(`language.${code}`)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            {/* preventDefault keeps the menu open, so the teacher sees the checkbox change. */}
            <DropdownMenuCheckboxItem
              checked={reduced}
              onCheckedChange={(v) => setReduced(v === true)}
              onSelect={(e) => e.preventDefault()}
            >
              {t("shell.reduceMotion")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => authService.logout()}>
              <LogOut aria-hidden />
              {t("auth.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
