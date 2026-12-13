import Link from "next/link"
import {
  Archive,
  BriefcaseBusiness,
  CircleCheckBig,
  Plus,
  Users,
} from "lucide-react"

import MetricCard from "@/components/dashboard/MetricCard"
import type { RecruiterDashboardData } from "@/lib/actions/recruiter-dashboard"

import RecentApplicationsTable from "./RecentApplicationsTable"

export default function RecruiterDashboard({
  data,
}: {
  data: RecruiterDashboardData
}) {
  const { recruiterName, metrics, recentApplications, hasError } = data

  return (
    <main className="min-h-screen w-full bg-[#08080a] pb-24 text-white">
      <div className="flex w-full flex-col gap-6 p-4 sm:p-6 lg:px-8 lg:py-6">
        <header className="min-w-0">
          <h1 className="truncate text-[22px] leading-7 font-semibold tracking-tight text-[#ededef]">
            Welcome back, {recruiterName}
          </h1>
        </header>

        {hasError && (
          <p
            role="status"
            className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-300"
          >
            Some dashboard data couldn&apos;t be loaded. Refresh the page to try
            again.
          </p>
        )}

        <section
          aria-label="Recruiter metrics"
          className="grid grid-cols-2 gap-4 xl:grid-cols-4"
        >
          <MetricCard
            label="Total Job Posts"
            value={metrics.totalJobs}
            icon={BriefcaseBusiness}
          />
          <MetricCard
            label="Total Applicants"
            value={metrics.totalApplicants}
            icon={Users}
          />
          <MetricCard
            label="Active Jobs"
            value={metrics.activeJobs}
            icon={CircleCheckBig}
          />
          <MetricCard
            label="Jobs Closed"
            value={metrics.closedJobs}
            icon={Archive}
          />
        </section>

        <section
          aria-labelledby="recent-applications-heading"
          className="flex flex-col gap-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h2
              id="recent-applications-heading"
              className="text-lg font-semibold tracking-tight text-[#ededef] sm:text-[22px]"
            >
              Recent Applications
            </h2>
            <Link
              href="/dashboard/recruiter/jobs"
              className="shrink-0 text-[13px] text-[#ededef] transition-opacity hover:opacity-70"
            >
              View all
            </Link>
          </div>

          <RecentApplicationsTable
            applications={recentApplications}
            hasJobs={metrics.totalJobs > 0}
          />
        </section>
      </div>

      <Link
        href="/dashboard/recruiter/jobs/new"
        aria-label="Create Job Post"
        className="group fixed right-4 bottom-4 z-40 flex items-center gap-3 sm:right-6 sm:bottom-6"
      >
        <span className="hidden h-9 items-center rounded-lg bg-[#fafafa] px-3 text-[13px] font-medium text-[#0b0b0c] shadow-lg shadow-black/40 transition-transform group-hover:-translate-y-0.5 sm:inline-flex">
          Create Job Post
        </span>
        <span className="flex size-14 items-center justify-center rounded-full bg-white text-[#0b0b0c] shadow-lg shadow-black/40 transition-transform group-hover:-translate-y-0.5">
          <Plus className="size-5" aria-hidden="true" />
        </span>
      </Link>
    </main>
  )
}
