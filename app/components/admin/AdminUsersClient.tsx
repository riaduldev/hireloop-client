"use client"

import { useEffect, useMemo, useState } from "react"
import { Users } from "lucide-react"

import AdminBadge, { BadgeTone } from "@/components/admin/AdminBadge"
import AdminDataTable, {
  AdminColumn,
} from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminSearchInput from "@/components/admin/AdminSearchInput"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import { Button } from "@/components/ui/button"
import { getUsers } from "@/lib/api/users"
import { formatDate, getInitials } from "@/lib/admin-utils"
import { AdminUser } from "@/types/admin"

const ROLE_TONES: Record<string, BadgeTone> = {
  seeker: "blue",
  recruiter: "violet",
  admin: "amber",
}

type RoleFilter = "all" | "seeker" | "recruiter" | "admin"

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All roles" },
  { value: "seeker", label: "Seekers" },
  { value: "recruiter", label: "Recruiters" },
  { value: "admin", label: "Admins" },
]

export default function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")

  useEffect(() => {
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
  }, [])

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

  const columns: AdminColumn<AdminUser>[] = [
    {
      header: "User",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-xs font-semibold text-[#a5a0ff]">
            {getInitials(user.name || user.email)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user.name || "Unknown"}
            </p>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              {user.email || "No email"}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Role",
      cell: (user) => (
        <AdminBadge tone={ROLE_TONES[user.role ?? ""] ?? "neutral"}>
          {user.role || "Unassigned"}
        </AdminBadge>
      ),
    },
    {
      header: "Plan",
      mobileLabel: "Plan",
      cell: (user) => (
        <AdminBadge tone={user.premium ? "emerald" : "neutral"}>
          {user.premium ? "Premium" : "Free"}
        </AdminBadge>
      ),
    },
    {
      header: "Joined",
      cell: (user) => formatDate(user.createdAt),
      hideOnMobile: true,
    },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        <AdminPageHeader
          title="Users"
          description="Browse all accounts and their roles on the platform."
        />

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <AdminSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search name or email..."
              />

              <select
                aria-label="Filter users by role"
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value as RoleFilter)
                }
                className="h-9 w-full cursor-pointer rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-neutral-200 focus:border-[#5c53fe]/60 focus:outline-none sm:w-40"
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
            </div>

            <p className="text-xs text-neutral-400">
              {filtered.length} {filtered.length === 1 ? "user" : "users"}
            </p>
          </div>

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
            />
          )}
        </div>
      </div>
    </section>
  )
}
