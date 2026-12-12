"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CreditCard,
  FileText,
  Users,
} from "lucide-react"

import AdminBadge, { BadgeTone } from "@/components/admin/AdminBadge"
import AdminDataTable, { AdminColumn } from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import StatCard from "@/components/admin/StatCard"
import { Button } from "@/components/ui/button"
import { getAdminStats } from "@/lib/api/admin"
import { formatDate, getInitials } from "@/lib/admin-utils"
import { AdminStats, AdminUser } from "@/types/admin"

const ROLE_TONES: Record<string, BadgeTone> = {
  seeker: "blue",
  recruiter: "violet",
  admin: "amber",
}

export default function AdminOverviewClient() {
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const data = await getAdminStats()
        if (isMounted) setStats(data)
      } catch (err) {
        console.error("Failed to load admin stats:", err)
        if (isMounted) setError("Failed to load dashboard data. Try again.")
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [])

  const userColumns: AdminColumn<AdminUser>[] = [
    {
      header: "User",
      cell: (user) => (
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-[11px] font-semibold text-[#a5a0ff]">
            {getInitials(user.name || user.email)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {user.name || "Unknown"}
            </p>
            <p className="truncate text-xs text-neutral-500">
              {user.email || "No email"}
            </p>
          </div>
        </div>
      ),
      hideOnMobile: false,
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
      header: "Joined",
      cell: (user) => formatDate(user.createdAt),
      hideOnMobile: true,
    },
  ]

  const jobColumns: AdminColumn<AdminStats["recentJobs"][number]>[] = [
    {
      header: "Job",
      cell: (job) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{job.title}</p>
          <p className="truncate text-xs text-neutral-500">
            {job.companyName || "Unknown company"}
          </p>
        </div>
      ),
    },
    {
      header: "Posted",
      cell: (job) => formatDate(job.createdAt),
      hideOnMobile: true,
    },
  ]

  if (error) {
    return (
      <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
        <AdminPageHeader
          title="Admin Dashboard"
          description="Platform overview and key metrics."
        />
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <AdminStatePanel
            icon={Users}
            title="Couldn't load the dashboard"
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
        </div>
      </section>
    )
  }

  if (!stats) {
    return (
      <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
        <AdminPageHeader
          title="Admin Dashboard"
          description="Platform overview and key metrics."
        />
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <AdminStatePanel icon={Users} title="Loading dashboard..." loading />
        </div>
      </section>
    )
  }

  const roleRows = [
    { label: "Job Seekers", value: stats.seekers, tone: "bg-blue-400" },
    { label: "Recruiters", value: stats.recruiters, tone: "bg-[#8f88ff]" },
    { label: "Admins", value: stats.admins, tone: "bg-amber-400" },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        <AdminPageHeader
          title="Admin Dashboard"
          description="Platform overview and key metrics at a glance."
          action={
            <Button
              onClick={() => router.push("/dashboard/admin/users")}
              className="w-full bg-[#5c53fe] text-white hover:bg-[#4b42e8] sm:w-auto"
            >
              Manage Users
              <ArrowUpRight className="ml-2 size-4" />
            </Button>
          }
        />

        {/* Key metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Users"
            value={stats.totalUsers}
            icon={Users}
            tone="violet"
            hint={`${stats.seekers} seekers · ${stats.recruiters} recruiters`}
          />
          <StatCard
            label="Total Jobs"
            value={stats.totalJobs}
            icon={BriefcaseBusiness}
            tone="blue"
            hint={`${stats.activeJobs} active listings`}
          />
          <StatCard
            label="Applications"
            value={stats.totalApplications}
            icon={FileText}
            tone="amber"
            hint="Across all job listings"
          />
          <StatCard
            label="Payments"
            value={stats.totalPayments}
            icon={CreditCard}
            tone="emerald"
            hint={`${stats.successfulPayments} successful`}
          />
        </div>

        {/* Role breakdown + recent activity */}
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-5">
            <h2 className="text-base font-semibold">Users by role</h2>
            <p className="mt-1 text-xs text-neutral-400">
              Distribution across the platform
            </p>

            <div className="mt-5 space-y-4">
              {roleRows.map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-300">{row.label}</span>
                    <span className="font-semibold text-white">
                      {row.value}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className={`h-full rounded-full ${row.tone}`}
                      style={{
                        width: `${
                          stats.totalUsers
                            ? Math.round((row.value / stats.totalUsers) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-base font-semibold">Recent users</h2>
                <p className="mt-0.5 text-xs text-neutral-400">
                  Newest accounts on HireLoop
                </p>
              </div>
              <Link
                href="/dashboard/admin/users"
                className="text-xs font-medium text-[#a5a0ff] hover:text-white"
              >
                View all
              </Link>
            </div>

            {stats.recentUsers.length > 0 ? (
              <AdminDataTable
                columns={userColumns}
                rows={stats.recentUsers}
                rowKey={(user) => user._id}
              />
            ) : (
              <AdminStatePanel compact icon={Users} title="No users yet" />
            )}
          </div>
        </div>

        {/* Recent jobs */}
        <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="text-base font-semibold">Recent jobs</h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Latest listings posted by recruiters
              </p>
            </div>
            <Link
              href="/dashboard/admin/jobs"
              className="text-xs font-medium text-[#a5a0ff] hover:text-white"
            >
              View all
            </Link>
          </div>

          {stats.recentJobs.length > 0 ? (
            <AdminDataTable
              columns={jobColumns}
              rows={stats.recentJobs}
              rowKey={(job) => job._id}
            />
          ) : (
            <AdminStatePanel
              compact
              icon={BriefcaseBusiness}
              title="No jobs yet"
            />
          )}
        </div>
      </div>
    </section>
  )
}
