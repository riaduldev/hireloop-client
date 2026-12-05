"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { useSession, signOut } from "@/lib/auth-client"
import { AppSidebar } from "@/components/dashboard/App-Sidebar"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import type { UserRole } from "@/lib/actions/sidebar-config"

const VALID_ROLES: UserRole[] = ["seeker", "recruiter", "admin"]

function isValidRole(role: unknown): role is UserRole {
  return (
    typeof role === "string" &&
    VALID_ROLES.some((validRole) => validRole === role)
  )
}

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const routeRole = pathname.split("/")[2]
  const rawRole = session?.user?.role
  const userRole = isValidRole(rawRole) ? rawRole : undefined
  const hasAccess = Boolean(session?.user && userRole && routeRole === userRole)

  const handleLogout = async () => {
    try {
      await signOut()
      router.replace("/sign-in")
      router.refresh()
    } catch (error) {
      console.error("Dashboard sign out failed:", error)
      toast.error("Unable to sign out. Please try again.")
    }
  }

  useEffect(() => {
    if (isPending) return

    if (!session?.user) {
      router.replace(`/sign-in?redirectTo=${encodeURIComponent(pathname)}`)
      return
    }

    if (!hasAccess && userRole) {
      router.replace(`/dashboard/${userRole}`)
    }
  }, [hasAccess, isPending, pathname, router, session?.user, userRole])

  if (isPending || !session?.user || (userRole && !hasAccess)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#08080c] px-4 text-sm text-neutral-400">
        Loading dashboard...
      </div>
    )
  }

  if (!userRole) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center bg-[#08080c] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111117] p-6 text-center">
          <h1 className="text-lg font-semibold">
            Dashboard access unavailable
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Your account role is missing or invalid. Please sign out and contact
            support if the issue continues.
          </p>
          <Button
            onClick={() => void handleLogout()}
            className="mt-5 bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
          >
            Sign out
          </Button>
        </div>
      </main>
    )
  }

  const subtitleByRole: Record<UserRole, string> = {
    admin: "Administrator",
    recruiter: "Recruiter",
    seeker: "Job Seeker",
  }

  const sidebarUser = {
    name: session.user.name || "User",
    subtitle: subtitleByRole[userRole],
    avatar: session.user.image ?? undefined,
  }

  return (
    <SidebarProvider className="[--dashboard-nav-height:78px] sm:[--dashboard-nav-height:82px] lg:[--dashboard-nav-height:96px]">
      <AppSidebar role={userRole} user={sidebarUser} onLogout={handleLogout} />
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
