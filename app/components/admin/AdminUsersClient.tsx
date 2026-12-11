"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, Check, ChevronDown, Settings, Users } from "lucide-react"
import { toast } from "sonner"

import AdminBadge from "@/components/admin/AdminBadge"
import AdminDataTable, { AdminColumn } from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminSearchInput from "@/components/admin/AdminSearchInput"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import RoleBadgeCell from "@/components/admin/RoleBadgeCell"
import StatCard from "@/components/admin/StatCard"
import UserAvatarCell from "@/components/admin/UserAvatarCell"
import { Button } from "@/components/ui/button"
import {
  activateUser,
  deleteUser,
  suspendUser,
  updateUserRole,
  type AdminActionResult,
} from "@/lib/actions/admin-users"
import { cn } from "@/lib/utils"
import { getUsers } from "@/lib/api/users"
import type { UserRole } from "@/lib/actions/sidebar-config"
import { AdminUser } from "@/types/admin"

type RoleFilter = "all" | "seeker" | "recruiter" | "admin"

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All roles" },
  { value: "seeker", label: "Seekers" },
  { value: "recruiter", label: "Recruiters" },
  { value: "admin", label: "Admins" },
]

/** Roles an admin can assign from the Actions dropdown */
const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "seeker", label: "Seeker" },
  { value: "recruiter", label: "Recruiter" },
  { value: "admin", label: "Admin" },
]

/** Dropdown text colors, matching the role badge tones */
const ROLE_SELECT_TEXT: Record<UserRole, string> = {
  seeker: "text-neutral-200",
  recruiter: "text-violet-400",
  admin: "text-amber-400",
}

/** Status action values inside the Actions dropdown (not real roles) */
const ACTION_SUSPEND = "__suspend"
const ACTION_ACTIVATE = "__activate"
const ACTION_DELETE = "__delete"

/** Narrow a stored role string; unknown/missing roles show no active segment */
const toUserRole = (role?: string): UserRole | undefined =>
  role === "seeker" || role === "recruiter" || role === "admin"
    ? role
    : undefined

/** Cutoff for the "New Signups (30d)" stat, computed once at module load */
const THIRTY_DAYS_AGO = Date.now() - 30 * 24 * 60 * 60 * 1000

/** "Oct 13, 2023" style join dates, matching the design */
const formatJoinDate = (date?: string) => {
  if (!date) return "N/A"

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return "N/A"

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function AdminUsersClient({
  initialUsers,
}: {
  /** Users fetched server-side (better-auth listUsers); skips the REST fetch */
  initialUsers?: AdminUser[]
}) {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers ?? [])
  const [loading, setLoading] = useState(!initialUsers)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  // Row whose action is in flight (its dropdown is disabled)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [manageRolesOpen, setManageRolesOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Server-provided users are already loaded — no client fetch needed
    if (initialUsers) return

    let isMounted = true

    const load = async () => {
      try {
        const data = await getUsers()
        if (isMounted) {
          setUsers(data.map((user) => ({ ...user, _id: user._id ?? "" })))
        }
      } catch (err) {
        console.error("Failed to load users:", err)
        if (isMounted) setError("Failed to load users. Please try again.")
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [initialUsers])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        `${user.name ?? ""} ${user.email ?? ""}`.toLowerCase().includes(query)

      const matchesRole =
        roleFilter === "all" || String(user.role ?? "") === roleFilter

      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const stats = useMemo(() => {
    const pct = (n: number) =>
      users.length ? Math.round((n / users.length) * 100) : 0
    const suspended = users.filter((user) => user.banned)
    const recruiters = users.filter((user) => user.role === "recruiter")
    const newSignups = users.filter((user) => {
      const created = user.createdAt ? new Date(user.createdAt).getTime() : NaN
      return !Number.isNaN(created) && created >= THIRTY_DAYS_AGO
    })

    return [
      {
        label: "Total Active Users",
        value: users.length - suspended.length,
        hint: `${pct(users.length - suspended.length)}% of all users`,
        hintTone: "green" as const,
      },
      {
        label: "Recruiter Growth",
        value: recruiters.length,
        hint: `${pct(recruiters.length)}% of all users`,
        hintTone: "green" as const,
      },
      {
        label: "Suspended Accounts",
        value: suspended.length,
        hint: `${pct(suspended.length)}% of total`,
        hintTone: "red" as const,
      },
      {
        label: "New Signups (30d)",
        value: newSignups.length,
        hint: "Steady activity",
        hintTone: "amber" as const,
      },
    ]
  }, [users])

  // Close the Manage Roles menu on outside click / Escape
  useEffect(() => {
    if (!manageRolesOpen) return

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest("[data-manage-roles]")) setManageRolesOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setManageRolesOpen(false)
    }

    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [manageRolesOpen])

  /**
   * Optimistically patch one user, run the server action, and revert to the
   * previous list on failure. Mirrors JobApplicationsClient.handleStatusChange.
   */
  const applyUserAction = async (
    userId: string,
    optimistic: (user: AdminUser) => AdminUser,
    action: () => Promise<AdminActionResult>,
    successMessage: string,
    fallbackError: string
  ) => {
    if (!users.some((user) => user._id === userId)) return

    const previousUsers = users
    setUpdatingId(userId)
    setUsers((prev) =>
      prev.map((user) => (user._id === userId ? optimistic(user) : user))
    )

    try {
      const result = await action()

      if (!result.success) {
        setUsers(previousUsers)
        toast.error(result.message)
        return
      }

      toast.success(successMessage)
    } catch (err) {
      console.error("User action failed:", err)
      setUsers(previousUsers)
      toast.error(fallbackError)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRoleChange = (userId: string, role: UserRole) => {
    const target = users.find((user) => user._id === userId)
    if (!target || target.role === role) return

    return applyUserAction(
      userId,
      (user) => ({ ...user, role }),
      () => updateUserRole(userId, role),
      `Role updated to ${role}`,
      "Could not update the role. Please try again."
    )
  }

  const handleSuspendUser = (user: AdminUser) =>
    applyUserAction(
      user._id,
      (target) => ({ ...target, banned: true }),
      () => suspendUser(user._id),
      "User suspended",
      "Could not suspend the user. Please try again."
    )

  const handleActivateUser = (user: AdminUser) =>
    applyUserAction(
      user._id,
      (target) => ({ ...target, banned: false }),
      () => activateUser(user._id),
      "User activated",
      "Could not activate the user. Please try again."
    )

  const handleDeleteUser = async (user: AdminUser) => {
    const previousUsers = users
    setUpdatingId(user._id)
    setUsers((prev) => prev.filter((target) => target._id !== user._id))

    try {
      const result = await deleteUser(user._id)

      if (!result.success) {
        setUsers(previousUsers)
        toast.error(result.message)
        return
      }

      toast.success("User deleted")
    } catch (err) {
      console.error("User delete failed:", err)
      setUsers(previousUsers)
      toast.error("Could not delete the user. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  /** Download the currently filtered users as a CSV file */
  const handleExportUsers = () => {
    const escape = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`

    const csv = [
      ["Name", "Email", "Role", "Joined", "Status"].join(","),
      ...filtered.map((user) =>
        [
          user.name,
          user.email,
          user.role,
          user.createdAt,
          user.banned ? "Suspended" : "Active",
        ]
          .map(escape)
          .join(",")
      ),
    ].join("\n")

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" })
    )
    const link = document.createElement("a")
    link.href = url
    link.download = "users.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  /** Dispatch an Actions dropdown choice to the matching stub handler */
  const handleActionSelect = (user: AdminUser, value: string) => {
    if (value === ACTION_SUSPEND) return handleSuspendUser(user)
    if (value === ACTION_ACTIVATE) return handleActivateUser(user)
    if (value === ACTION_DELETE) return handleDeleteUser(user)

    handleRoleChange(user._id, value as UserRole)
  }

  /**
   * Unified Actions dropdown for a row: role switch (Seeker / Recruiter /
   * Admin) plus status actions (Suspend, or Activate + Delete when suspended).
   */
  const roleDropdownForUser = (user: AdminUser, className?: string) => {
    const currentRole = toUserRole(user.role)

    return (
      <div className={cn("relative inline-flex items-center", className)}>
        <select
          aria-label={`Actions for ${user.name || user.email || "user"}`}
          value={currentRole ?? ""}
          disabled={updatingId === user._id}
          onChange={(event) => handleActionSelect(user, event.target.value)}
          className={cn(
            "h-9 w-full cursor-pointer appearance-none rounded-lg border border-white/10 bg-[#101015] pr-8 pl-3 text-sm font-medium whitespace-nowrap shadow-sm transition-colors outline-none hover:border-[#5c53fe]/50 focus:border-[#5c53fe]/70 focus:ring-2 focus:ring-[#5c53fe]/30",
            currentRole ? ROLE_SELECT_TEXT[currentRole] : "text-neutral-400"
          )}
        >
          {!currentRole && (
            <option value="" disabled className="bg-[#17171f] text-white">
              Unassigned
            </option>
          )}

          <optgroup label="Role" className="bg-[#17171f] text-white">
            {ROLE_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-[#17171f] text-white"
              >
                {option.label}
              </option>
            ))}
          </optgroup>

          <optgroup label="Status" className="bg-[#17171f] text-white">
            {user.banned ? (
              <>
                <option
                  value={ACTION_ACTIVATE}
                  className="bg-[#17171f] text-emerald-400"
                >
                  Activate account
                </option>
                <option
                  value={ACTION_DELETE}
                  className="bg-[#17171f] text-red-400"
                >
                  Delete user
                </option>
              </>
            ) : (
              <option
                value={ACTION_SUSPEND}
                className="bg-[#17171f] text-red-400"
              >
                Suspend account
              </option>
            )}
          </optgroup>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-neutral-500" />
      </div>
    )
  }

  const columns: AdminColumn<AdminUser>[] = [
    {
      header: "User Name",
      cell: (user) => (
        <UserAvatarCell name={user.name} email={user.email} showEmail={false} />
      ),
    },
    {
      header: "Email Address",
      cell: (user) => (
        <span className="block truncate text-sm text-neutral-300">
          {user.email || "No email"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Role",
      cell: (user) => <RoleBadgeCell role={user.role} />,
    },
    {
      header: "Join Date",
      cell: (user) => formatJoinDate(user.createdAt),
      hideOnMobile: true,
    },
    {
      header: "Status",
      cell: (user) => (
        <AdminBadge tone={user.banned ? "red" : "emerald"}>
          {user.banned ? "Suspended" : "Active"}
        </AdminBadge>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      hideOnMobile: true,
      cell: (user) => (
        <div className="flex items-center justify-end whitespace-nowrap">
          {roleDropdownForUser(user)}
        </div>
      ),
    },
  ]

  /** Mobile/tablet card: identity + status, role/joined line, Actions dropdown */
  const renderUserMobileCard = (user: AdminUser) => (
    <div>
      <div className="flex items-start justify-between gap-2">
        <UserAvatarCell
          name={user.name}
          email={user.email}
          className="min-w-0"
        />
        <AdminBadge tone={user.banned ? "red" : "emerald"}>
          {user.banned ? "Suspended" : "Active"}
        </AdminBadge>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <RoleBadgeCell role={user.role} />
        <span className="text-xs text-neutral-500">
          Joined {formatJoinDate(user.createdAt)}
        </span>
      </div>

      <p className="mt-3.5 mb-1.5 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
        Role &amp; Status
      </p>
      {roleDropdownForUser(user, "flex w-full")}
    </div>
  )

  const utilityButtonClass =
    "flex size-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#101015] text-neutral-400 transition-colors hover:text-white"

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        {/* Utility bar */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 sm:max-w-md">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by email..."
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => toast.info("No new notifications")}
              className={utilityButtonClass}
            >
              <Bell className="size-4" />
            </button>

            <button
              type="button"
              aria-label="Admin settings"
              onClick={() => router.push("/dashboard/admin/settings")}
              className={utilityButtonClass}
            >
              <Settings className="size-4" />
            </button>

            <div className="relative" data-manage-roles>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={manageRolesOpen}
                onClick={() => setManageRolesOpen((open) => !open)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/10 bg-[#101015] px-3 text-sm font-medium text-neutral-200 transition-colors hover:text-white"
              >
                Manage Roles
                <ChevronDown
                  className={cn(
                    "size-4 text-neutral-500 transition-transform",
                    manageRolesOpen && "rotate-180"
                  )}
                />
              </button>

              {manageRolesOpen && (
                <div
                  role="menu"
                  aria-label="Filter by role"
                  className="absolute top-full right-0 z-30 mt-2 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#17171f] py-1.5 shadow-2xl shadow-black/60"
                >
                  <p className="px-3 pt-1.5 pb-1 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                    Filter by role
                  </p>
                  {ROLE_FILTERS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={roleFilter === option.value}
                      onClick={() => {
                        setRoleFilter(option.value)
                        setManageRolesOpen(false)
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-neutral-200 transition-colors hover:bg-white/5"
                    >
                      <span className="flex-1 text-left">{option.label}</span>
                      {roleFilter === option.value && (
                        <Check className="size-4 text-[#a5a0ff]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <AdminPageHeader
          title="User Management"
          description="Review, filter, and manage platform access for all users."
          action={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label="Filter users by role"
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value as RoleFilter)
                }
                className="h-10 w-full cursor-pointer rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-neutral-200 focus:border-[#5c53fe]/60 focus:outline-none sm:w-40"
              >
                {ROLE_FILTERS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#20202b] text-white"
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                onClick={handleExportUsers}
                className="h-10 bg-white px-4 text-black hover:bg-neutral-200"
              >
                Export List
              </Button>
            </div>
          }
        />

        {/* Live platform stats */}
        {!loading && (
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                hint={stat.hint}
                hintTone={stat.hintTone}
              />
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          {/* States */}
          {loading && (
            <AdminStatePanel icon={Users} title="Loading users..." loading />
          )}

          {!loading && error && (
            <AdminStatePanel
              icon={Users}
              title="Couldn't load users"
              message={error}
              action={
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
                >
                  Try Again
                </Button>
              }
            />
          )}

          {!loading && !error && filtered.length === 0 && (
            <AdminStatePanel
              icon={Users}
              title="No users found"
              message="Try a different search term or role filter."
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <AdminDataTable
              columns={columns}
              rows={filtered}
              rowKey={(user) => user._id || user.email || ""}
              renderMobileCard={renderUserMobileCard}
            />
          )}
        </div>
      </div>
    </section>
  )
}
