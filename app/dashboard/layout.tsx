"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"
import { useSession } from "@/lib/auth-client"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const routeRole = pathname.split("/")[2]
  const userRole = session?.user?.role
  const hasAccess = Boolean(session?.user && routeRole === userRole)

  useEffect(() => {
    if (isPending) return

    if (!session?.user) {
      router.replace(`/sign-in?redirectTo=${encodeURIComponent(pathname)}`)
      return
    }

    if (
      !hasAccess &&
      (userRole === "seeker" ||
        userRole === "recruiter" ||
        userRole === "admin")
    ) {
      router.replace(`/dashboard/${userRole}`)
    }
  }, [hasAccess, isPending, pathname, router, session?.user, userRole])

  if (isPending || !session?.user || !hasAccess) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#08080c] px-4 text-sm text-neutral-400">
        Loading dashboard...
      </div>
    )
  }

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <div className="min-w-0 flex-1">
        <div className="flex h-12 items-center border-b border-white/10 bg-[#08080c] px-3 text-white">
          <SidebarTrigger aria-label="Toggle dashboard navigation" />
        </div>
        {children}
      </div>
    </SidebarProvider>
  )
}

export default DashboardLayout
