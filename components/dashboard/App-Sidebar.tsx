"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { CSSProperties } from "react"
import { House, LogOut } from "lucide-react"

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { SIDEBAR_NAV_ITEMS, type UserRole } from "@/lib/actions/sidebar-config"

interface AppSidebarProps {
  role: UserRole
  user: {
    name: string
    subtitle: string
    avatar?: string
  }
  onLogout?: () => void
}

export function AppSidebar({ role, user, onLogout }: AppSidebarProps) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const navItems = SIDEBAR_NAV_ITEMS[role]
  const activeUrl = navItems
    .filter(
      (item) => pathname === item.url || pathname.startsWith(`${item.url}/`)
    )
    .sort((left, right) => right.url.length - left.url.length)[0]?.url
  const initials = user.name.trim().slice(0, 2).toUpperCase() || "U"

  return (
    <Sidebar
      className="border-r border-white/10 bg-[#08080c] text-neutral-300 md:top-[var(--dashboard-nav-height)] md:bottom-auto md:h-[calc(100svh-var(--dashboard-nav-height))]"
      style={
        {
          "--sidebar": "#08080c",
          "--sidebar-foreground": "#d4d4d8",
          "--sidebar-border": "rgb(255 255 255 / 0.1)",
          "--sidebar-accent": "rgb(255 255 255 / 0.05)",
          "--sidebar-accent-foreground": "#fff",
          "--sidebar-primary": "#5c53fe",
          "--sidebar-primary-foreground": "#fff",
          "--sidebar-ring": "#8b85ff",
        } as CSSProperties
      }
    >
      <SidebarHeader className="gap-5 px-4 pt-5 pb-4">
        <Link href="/" className="flex items-center py-1">
          <Image
            src="/images/logo.png"
            alt="HireLoop"
            width={160}
            height={40}
            className="h-8 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111117] p-3">
          <Avatar className="size-10 border border-white/10">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="bg-white/10 text-xs text-white">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-white">
              {user.name}
            </span>
            <span className="truncate text-xs text-neutral-400">
              {user.subtitle}
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 pt-1">
        <SidebarGroup className="gap-1">
          <SidebarGroupLabel className="px-3 text-[11px] font-semibold tracking-[0.14em] text-neutral-500 uppercase">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <Link href="/" onClick={() => setOpenMobile(false)} />
                  }
                  className="relative h-10 rounded-lg px-3 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <House className="size-4" />
                  <span>Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {navItems.map((item) => {
                const isActive = item.url === activeUrl

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      render={
                        <Link
                          href={item.url}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      className="relative h-10 rounded-lg px-3 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white data-active:bg-[#5c53fe]/15 data-active:font-medium data-active:text-white data-active:before:absolute data-active:before:top-2 data-active:before:bottom-2 data-active:before:left-0 data-active:before:w-[3px] data-active:before:rounded-r-full data-active:before:bg-[#5c53fe]"
                    >
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-4">
        <Button
          variant="ghost"
          onClick={onLogout}
          className="h-10 w-full justify-start gap-2.5 px-2 text-sm font-medium text-neutral-400 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" />
          <span>Sign out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
