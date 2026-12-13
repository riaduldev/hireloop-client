"use client"

import { useEffect, useMemo, useState } from "react"
import { BriefcaseBusiness, Users } from "lucide-react"

import AdminBadge, { BadgeTone } from "@/components/admin/AdminBadge"
import AdminDataTable, { AdminColumn } from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminSearchInput from "@/components/admin/AdminSearchInput"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import { Button } from "@/components/ui/button"
import { getJobs } from "@/lib/api/jobs"
import { getUsers } from "@/lib/api/users"
import { formatDate } from "@/lib/format"
import { Job } from "@/types/jobs"

type StatusFilter = "all" | "active" | "expired"

const isExpired = (job: Job) =>
  ["expired", "closed"].includes(String(job.status ?? "").toLowerCase())

const formatSalary = (job: Job) => {
  const { min, max, frequency } = job.salary ?? {}

  if (typeof min !== "number" && typeof max !== "number") return "—"

  const range =
    typeof min === "number" && typeof max === "number"
      ? `$${min.toLocaleString()} - $${max.toLocaleString()}`
      : typeof min === "number"
        ? `$${min.toLocaleString()}+`
        : `Up to $${max?.toLocaleString()}`

  return frequency ? `${range}/${frequency}` : range
}

export default function AdminJobsClient() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [recruiterNames, setRecruiterNames] = useState<Record<string, string>>(
    {}
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const [jobsData, usersData] = await Promise.all([
          getJobs(),
          getUsers().catch(() => []),
        ])

        if (!isMounted) return

        setJobs(Array.isArray(jobsData) ? jobsData : [])
        setRecruiterNames(
          Object.fromEntries(
            usersData
              .filter((user) => user._id && user.name)
              .map((user) => [user._id!, user.name!])
          )
        )
      } catch (err) {
        console.error("Failed to load jobs:", err)
        if (isMounted) setError("Failed to load jobs. Please try again.")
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

    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        `${job.title ?? ""} ${job.companyName ?? ""} ${job.category ?? ""}`
          .toLowerCase()
          .includes(query)

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "expired") === isExpired(job)

      return matchesSearch && matchesStatus
    })
  }, [jobs, search, statusFilter])

  const columns: AdminColumn<Job>[] = [
    {
      header: "Job",
      cell: (job) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {job.title || "Untitled job"}
          </p>
          <p className="mt-0.5 truncate text-xs text-[#6ea8fe]">
            {job.category || "General"}
          </p>
        </div>
      ),
    },
    {
      header: "Company",
      cell: (job) => (
        <span className="block truncate text-sm">{job.companyName || "—"}</span>
      ),
    },
    {
      header: "Posted by",
      cell: (job) => (
        <span className="block truncate text-xs text-neutral-300">
          {recruiterNames[String(job.userId ?? "")] || "—"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Type",
      cell: (job) => (
        <span className="inline-flex rounded-md border border-white/10 bg-[#20202b] px-2.5 py-1 text-xs text-neutral-200 capitalize">
          {job.jobType?.replaceAll("-", " ") || "N/A"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Applicants",
      cell: (job) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300">
          <Users className="size-3.5 text-neutral-500" />
          {job.applicantsCount ??
            job.candidatesCount ??
            job.applicationsCount ??
            0}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Salary",
      cell: (job) => (
        <span className="block truncate text-xs text-neutral-300">
          {formatSalary(job)}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Status",
      cell: (job) => {
        const tone: BadgeTone = isExpired(job) ? "neutral" : "emerald"
        return (
          <AdminBadge tone={tone}>
            {isExpired(job) ? "Expired" : "Active"}
          </AdminBadge>
        )
      },
    },
    {
      header: "Posted",
      cell: (job) => formatDate(job.createdAt),
      hideOnMobile: true,
    },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        <AdminPageHeader
          title="Jobs"
          description="All job listings posted across the platform."
        />

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <AdminSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search title, company or category..."
              />

              <select
                aria-label="Filter jobs by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="h-9 w-full cursor-pointer rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-neutral-200 focus:border-[#5c53fe]/60 focus:outline-none sm:w-36"
              >
                <option value="all" className="bg-[#20202b] text-white">
                  All statuses
                </option>
                <option value="active" className="bg-[#20202b] text-white">
                  Active
                </option>
                <option value="expired" className="bg-[#20202b] text-white">
                  Expired
                </option>
              </select>
            </div>

            <p className="text-xs text-neutral-400">
              {filtered.length} {filtered.length === 1 ? "job" : "jobs"}
            </p>
          </div>

          {loading && (
            <AdminStatePanel
              icon={BriefcaseBusiness}
              title="Loading jobs..."
              loading
            />
          )}

          {!loading && error && (
            <AdminStatePanel
              icon={BriefcaseBusiness}
              title="Couldn't load jobs"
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
              icon={BriefcaseBusiness}
              title="No jobs found"
              message="Try a different search term or status filter."
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <AdminDataTable
              columns={columns}
              rows={filtered}
              rowKey={(job, index) => String(job._id ?? job.id ?? index)}
            />
          )}
        </div>
      </div>
    </section>
  )
}
