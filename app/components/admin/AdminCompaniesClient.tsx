"use client"

import { useEffect, useMemo, useState } from "react"
import { Building2 } from "lucide-react"

import AdminBadge from "@/components/admin/AdminBadge"
import AdminDataTable, { AdminColumn } from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminSearchInput from "@/components/admin/AdminSearchInput"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import { Button } from "@/components/ui/button"
import { getJobs } from "@/lib/api/jobs"
import { formatDate, getInitials } from "@/lib/format"
import { CompanySummary } from "@/types/admin"
import { Job } from "@/types/jobs"

export default function AdminCompaniesClient() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const data = await getJobs()
        const jobs: Job[] = Array.isArray(data) ? data : []

        // Aggregate companies from the live job listings
        const byCompany = new Map<string, CompanySummary>()

        for (const job of jobs) {
          const name = job.companyName?.trim() || "Unknown company"
          const entry =
            byCompany.get(name) ??
            ({
              name,
              jobCount: 0,
              categories: [],
              locations: [],
            } as CompanySummary)

          entry.jobCount += 1

          if (job.category && !entry.categories.includes(job.category)) {
            entry.categories.push(job.category)
          }

          const location = job.remoteAllowed ? "Remote" : job.location
          if (location && !entry.locations.includes(location)) {
            entry.locations.push(location)
          }

          if (
            job.createdAt &&
            (!entry.latestJob || job.createdAt > entry.latestJob)
          ) {
            entry.latestJob = job.createdAt
          }

          byCompany.set(name, entry)
        }

        if (isMounted) {
          setCompanies(
            [...byCompany.values()].sort((a, b) => b.jobCount - a.jobCount)
          )
        }
      } catch (err) {
        console.error("Failed to load companies:", err)
        if (isMounted) setError("Failed to load companies. Please try again.")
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

    return companies.filter((company) =>
      !query
        ? true
        : `${company.name} ${company.categories.join(" ")} ${company.locations.join(
            " "
          )}`
            .toLowerCase()
            .includes(query)
    )
  }, [companies, search])

  const columns: AdminColumn<CompanySummary>[] = [
    {
      header: "Company",
      cell: (company) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1e1e29] text-xs font-semibold text-[#a5a0ff]">
            {getInitials(company.name)}
          </div>
          <p className="truncate text-sm font-semibold text-white">
            {company.name}
          </p>
        </div>
      ),
    },
    {
      header: "Jobs",
      cell: (company) => (
        <AdminBadge tone="violet">{company.jobCount}</AdminBadge>
      ),
    },
    {
      header: "Categories",
      cell: (company) => (
        <span className="block truncate text-xs text-neutral-300">
          {company.categories.slice(0, 2).join(", ") || "—"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Locations",
      cell: (company) => (
        <span className="block truncate text-xs text-neutral-300">
          {company.locations.slice(0, 2).join(", ") || "—"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Last Posted",
      cell: (company) => formatDate(company.latestJob),
    },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        <AdminPageHeader
          title="Companies"
          description="Companies hiring on HireLoop, with their live job counts."
        />

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search company, category or location..."
            />
            <p className="text-xs text-neutral-400">
              {filtered.length}{" "}
              {filtered.length === 1 ? "company" : "companies"}
            </p>
          </div>

          {loading && (
            <AdminStatePanel
              icon={Building2}
              title="Loading companies..."
              loading
            />
          )}

          {!loading && error && (
            <AdminStatePanel
              icon={Building2}
              title="Couldn't load companies"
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
              icon={Building2}
              title="No companies found"
              message="Try a different search term."
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <AdminDataTable
              columns={columns}
              rows={filtered}
              rowKey={(company) => company.name}
            />
          )}
        </div>
      </div>
    </section>
  )
}
