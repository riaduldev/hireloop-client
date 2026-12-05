"use client"

import React, { Suspense, useCallback, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Archive,
  ArchiveRestore,
  Bell,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Download,
  Mail,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type ApplicationStatus =
  | "Applied"
  | "Review"
  | "Shortlisted"
  | "Interview"
  | "Offered"
  | "Rejected"

export type Application = {
  id: string
  jobId: string
  jobTitle: string
  jobType: string
  workMode: "Remote" | "Hybrid" | "On-site"
  companyName: string
  status: ApplicationStatus
  appliedLabel: string
  appliedAt: string
  archived?: boolean
  coverLetter: string
  location: string
  salary: string
}

// Future: Replace or hydrate this from your backend API (e.g., GET /api/applications)
const INITIAL_APPLICATIONS: Application[] = [
  {
    id: "1",
    jobId: "job_1",
    jobTitle: "Senior Frontend Engineer",
    jobType: "Full-time",
    workMode: "Remote",
    companyName: "Stark Industries",
    status: "Applied",
    appliedLabel: "2 hours ago",
    appliedAt: "2026-12-04",
    archived: false,
    location: "Remote",
    salary: "$145k – $175k",
    coverLetter:
      "Dear Hiring Team, I specialize in React, Next.js, and TypeScript with a strong focus on accessible, high-performance interfaces.",
  },
  {
    id: "2",
    jobId: "job_2",
    jobTitle: "Product Designer",
    jobType: "Contract",
    workMode: "Hybrid",
    companyName: "Cyberdyne Systems",
    status: "Review",
    appliedLabel: "1 day ago",
    appliedAt: "2026-12-03",
    archived: false,
    location: "San Francisco, CA",
    salary: "$110/hr",
    coverLetter:
      "Dear Hiring Team, I enjoy translating complex workflows into clean design systems and intuitive user journeys.",
  },
  {
    id: "3",
    jobId: "job_3",
    jobTitle: "Lead Data Scientist",
    jobType: "Full-time",
    workMode: "On-site",
    companyName: "Wayne Enterprises",
    status: "Shortlisted",
    appliedLabel: "4 days ago",
    appliedAt: "2026-11-30",
    archived: false,
    location: "Gotham / New York",
    salary: "$160k – $190k",
    coverLetter:
      "Dear Hiring Team, I have extensive experience building production ML pipelines and analytical decision tools.",
  },
  {
    id: "4",
    jobId: "job_4",
    jobTitle: "Cloud Architect",
    jobType: "Full-time",
    workMode: "Remote",
    companyName: "Oscorp Tech",
    status: "Rejected",
    appliedLabel: "1 week ago",
    appliedAt: "2026-11-27",
    archived: false,
    location: "Remote",
    salary: "$155k – $180k",
    coverLetter:
      "Dear Hiring Team, I am excited about your distributed infrastructure roadmap and multi-region reliability goals.",
  },
  {
    id: "5",
    jobId: "job_5",
    jobTitle: "AI Research Engineer",
    jobType: "Full-time",
    workMode: "Hybrid",
    companyName: "Hooli Corp",
    status: "Offered",
    appliedLabel: "2 weeks ago",
    appliedAt: "2026-11-20",
    archived: false,
    location: "Palo Alto, CA",
    salary: "$170k – $205k",
    coverLetter:
      "Dear Hiring Team, I am thrilled to share my work on applied LLM tooling, evaluation, and low-latency inference.",
  },
  {
    id: "6",
    jobId: "job_6",
    jobTitle: "Full Stack Developer",
    jobType: "Full-time",
    workMode: "Remote",
    companyName: "Acme Cloud",
    status: "Interview",
    appliedLabel: "3 weeks ago",
    appliedAt: "2026-11-12",
    archived: true,
    location: "Remote",
    salary: "$130k – $155k",
    coverLetter:
      "Dear Hiring Team, I build end-to-end TypeScript and Node.js applications with clean APIs and database schemas.",
  },
]

const ITEMS_PER_PAGE = 5

function getStatusBadgeClass(status: ApplicationStatus) {
  switch (status) {
    case "Applied":
      return "border-white/10 bg-[#1e1e26] text-neutral-300"
    case "Review":
      return "border-amber-500/25 bg-amber-500/15 text-amber-300"
    case "Shortlisted":
      return "border-blue-500/25 bg-blue-500/15 text-blue-300"
    case "Interview":
      return "border-indigo-500/25 bg-indigo-500/15 text-indigo-300"
    case "Rejected":
      return "border-red-500/25 bg-red-500/15 text-red-400"
    case "Offered":
      return "border-emerald-500/25 bg-emerald-500/15 text-emerald-300"
    default:
      return "border-white/10 bg-[#1e1e26] text-neutral-300"
  }
}

function getRowIcon(index: number) {
  const icons = [Code2, Sparkles, Cpu, Building2, Briefcase]
  const IconComp = icons[index % icons.length]
  return <IconComp className="h-4 w-4 text-neutral-300" />
}

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full flex-1 items-center justify-center bg-[#08080c] px-4 py-12 text-sm text-neutral-400">
          Loading applications...
        </div>
      }
    >
      <ApplicationsContent />
    </Suspense>
  )
}

function ApplicationsContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") ?? ""

  const [applications, setApplications] =
    useState<Application[]>(INITIAL_APPLICATIONS)

  const [isLoading, setIsLoading] = useState(false)
  const [tab, setTab] = useState<"active" | "archived">("active")
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)

  // Future: Hook this function up to your backend endpoint when ready
  const loadApplications = useCallback(async (showToast = false) => {
    setIsLoading(true)
    try {
      // Example:
      // const res = await fetch("/api/applications", { cache: "no-store" })
      // if (!res.ok) throw new Error("Failed to fetch applications")
      // const data = await res.json()
      // const list = Array.isArray(data?.applications) ? data.applications : data
      // setApplications(list)
      setApplications((prev) => [...prev])
      if (showToast) {
        toast.success("Applications synced")
      }
    } catch (error) {
      console.error(error)
      toast.error("Could not refresh applications")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const queryFromUrl = searchParams.get("q") ?? ""
    if (queryFromUrl !== null) {
      setSearchQuery(queryFromUrl)
      setCurrentPage(1)
    }
  }, [searchParams])

  // Dynamic KPIs computed from live applications state
  const stats = useMemo(() => {
    const totalApplied = applications.length
    const shortlistedCount = applications.filter(
      (app) =>
        app.status === "Shortlisted" ||
        app.status === "Interview" ||
        app.status === "Offered"
    ).length
    const interviewsCount = applications.filter(
      (app) => app.status === "Interview" || app.status === "Shortlisted"
    ).length
    const successfulCount = applications.filter(
      (app) => app.status === "Offered" || app.status === "Shortlisted"
    ).length

    const successRate =
      totalApplied > 0 ? Math.round((successfulCount / totalApplied) * 100) : 0

    const activeCount = applications.filter((app) => !app.archived).length
    const archivedCount = applications.filter((app) => Boolean(app.archived)).length

    return {
      totalApplied,
      shortlistedCount,
      interviewsCount,
      successRate,
      activeCount,
      archivedCount,
    }
  }, [applications])

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return applications.filter((app) => {
      const matchesTab = tab === "active" ? !app.archived : Boolean(app.archived)
      if (!matchesTab) return false

      if (!q) return true

      return (
        app.jobTitle.toLowerCase().includes(q) ||
        app.companyName.toLowerCase().includes(q) ||
        app.status.toLowerCase().includes(q) ||
        app.jobType.toLowerCase().includes(q) ||
        app.workMode.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q)
      )
    })
  }, [applications, tab, searchQuery])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / ITEMS_PER_PAGE)
  )

  const safePage = Math.min(currentPage, totalPages)

  const paginatedApplications = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredApplications.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredApplications, safePage])

  const startIndex =
    filteredApplications.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1
  const endIndex = Math.min(
    safePage * ITEMS_PER_PAGE,
    filteredApplications.length
  )

  const handleToggleArchive = (appId: string) => {
    setApplications((prev) =>
      prev.map((item) => {
        if (item.id !== appId) return item
        const nextArchived = !item.archived
        toast(
          nextArchived
            ? `Archived "${item.jobTitle}"`
            : `Restored "${item.jobTitle}" to Active`
        )
        return { ...item, archived: nextArchived }
      })
    )
    setSelectedApp(null)
  }

  const handleExportPdf = () => {
    if (filteredApplications.length === 0) {
      toast("No applications to export")
      return
    }

    const lines = [
      `My Applications (${tab.toUpperCase()})`,
      `Generated: ${new Date().toLocaleString()}`,
      `Total Shown: ${filteredApplications.length}`,
      "--------------------------------------------------",
      ...filteredApplications.map(
        (app, i) =>
          `${i + 1}. ${app.jobTitle} — ${app.companyName} | ${app.status} | Applied: ${app.appliedAt} | ${app.salary}`
      ),
    ].join("\n")

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `my-applications-${tab}.txt`
    link.click()
    URL.revokeObjectURL(url)

    toast.success("Applications report exported", {
      description: `Downloaded ${filteredApplications.length} ${tab} records.`,
    })
  }

  return (
    <div className="flex min-h-screen w-full flex-1 flex-col overflow-x-hidden bg-[#08080c] text-white">
      {/* Top Bar */}
      <header className="flex h-14 w-full items-center justify-between gap-2.5 border-b border-white/[0.07] px-3.5 sm:gap-4 sm:px-6 lg:px-8">
        <div className="relative min-w-0 flex-1 max-w-[320px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search applications..."
            className="h-8 w-full rounded-md border-white/[0.08] bg-[#111117] pl-8 text-xs text-white placeholder:text-neutral-500 focus-visible:border-white/20 focus-visible:ring-0"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            aria-label="Refresh applications"
            onClick={() => loadApplications(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            aria-label="Notifications"
            onClick={() =>
              toast(
                `You have ${stats.interviewsCount} active shortlist/interview updates`
              )
            }
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Bell className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Messages"
            onClick={() => toast("Inbox is up to date")}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Mail className="h-4 w-4" />
          </button>

          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-tr from-emerald-500/30 to-sky-400/30 text-[11px] font-bold text-white">
            A
          </div>
        </div>
      </header>

      {/* Main Full-Width Content Area */}
      <main className="w-full flex-1 px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
        {/* Title + Active/Archived + Export PDF */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              My Applications
            </h1>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              Track your job applications and interview progress in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#101016] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setTab("active")
                  setCurrentPage(1)
                }}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  tab === "active"
                    ? "bg-[#1c1c25] text-white"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                Active ({stats.activeCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("archived")
                  setCurrentPage(1)
                }}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  tab === "archived"
                    ? "bg-[#1c1c25] text-white"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                Archived ({stats.archivedCount})
              </button>
            </div>

            <Button
              type="button"
              onClick={handleExportPdf}
              className="h-8 rounded-lg bg-white px-3 text-xs font-semibold text-[#09090d] hover:bg-neutral-200 sm:px-3.5"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* 4 Dynamic KPI Summary Cards */}
        <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-3.5 sm:p-4">
            <p className="text-[11px] font-medium text-neutral-400 sm:text-xs">
              Total Applied
            </p>
            <p className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {stats.totalApplied}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-3.5 sm:p-4">
            <p className="text-[11px] font-medium text-neutral-400 sm:text-xs">
              Shortlisted
            </p>
            <p className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {stats.shortlistedCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-3.5 sm:p-4">
            <p className="text-[11px] font-medium text-neutral-400 sm:text-xs">
              Interviews
            </p>
            <p className="mt-2 text-xl font-bold tracking-tight text-amber-400 sm:text-2xl">
              {stats.interviewsCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-3.5 sm:p-4">
            <p className="text-[11px] font-medium text-neutral-400 sm:text-xs">
              Success Rate
            </p>
            <p className="mt-2 text-xl font-bold tracking-tight text-emerald-400 sm:text-2xl">
              {stats.successRate}%
            </p>
          </div>
        </div>

        {/* Applications Table Card */}
        <div className="mt-5 w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#101016]">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-14 animate-pulse rounded-lg bg-white/[0.04]"
                />
              ))}
            </div>
          ) : paginatedApplications.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <p className="text-sm font-medium text-neutral-200">
                No {tab} applications found.
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Try adjusting your search or explore open roles.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {searchQuery && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("")
                      setCurrentPage(1)
                    }}
                    className="h-8 border-white/15 bg-transparent text-xs text-neutral-200 hover:bg-white/5"
                  >
                    Clear Search
                  </Button>
                )}
                <Link
                  href="/browse-jobs"
                  className="inline-flex h-8 items-center rounded-lg bg-white px-4 text-xs font-semibold text-[#09090d] hover:bg-neutral-200"
                >
                  Browse Jobs
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Table View */}
              <div className="hidden w-full overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-[11px] font-medium text-neutral-500">
                      <th className="px-5 py-3.5">Job Title</th>
                      <th className="px-4 py-3.5">Company</th>
                      <th className="px-4 py-3.5">Applied</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-xs">
                    {paginatedApplications.map((app, index) => (
                      <tr
                        key={app.id}
                        className="transition-colors hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] ${
                                app.status === "Rejected"
                                  ? "border-red-500/30 bg-red-500/15"
                                  : "bg-[#16161f]"
                              }`}
                            >
                              {getRowIcon(index)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-white">
                                {app.jobTitle}
                              </p>
                              <p className="mt-0.5 text-[11px] text-neutral-500">
                                {app.jobType} • {app.workMode}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 font-medium text-neutral-200">
                          {app.companyName}
                        </td>

                        <td className="px-4 py-4 text-neutral-400">
                          {app.appliedLabel}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                              app.status
                            )}`}
                          >
                            {app.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="text-xs font-medium text-neutral-300 transition-colors hover:text-white"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="divide-y divide-white/[0.07] md:hidden">
                {paginatedApplications.map((app, index) => (
                  <div key={app.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#16161f]">
                          {getRowIcon(index)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {app.jobTitle}
                          </p>
                          <p className="truncate text-[11px] text-neutral-500">
                            {app.companyName} • {app.jobType} • {app.workMode}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs text-neutral-400">
                      <span>Applied {app.appliedLabel}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="font-medium text-neutral-200 hover:text-white"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Dynamic Footer Info + Pagination Controls */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] px-4 py-3.5 text-xs text-neutral-500 sm:flex-row sm:px-5">
            <p className="text-center sm:text-left">
              Showing {startIndex}–{endIndex} of {filteredApplications.length}{" "}
              applications
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#13131b] text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCurrentPage(num)}
                    className={`h-7 min-w-7 rounded-md px-2 text-xs font-medium transition-colors ${
                      safePage === num
                        ? "bg-white text-[#09090d]"
                        : "border border-white/[0.08] bg-[#13131b] text-neutral-400 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                aria-label="Next page"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#13131b] text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Application Details Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#111117] p-5 text-white shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                    selectedApp.status
                  )}`}
                >
                  {selectedApp.status}
                </span>
                <h2 className="mt-2 text-lg font-bold text-white">
                  {selectedApp.jobTitle}
                </h2>
                <p className="text-xs text-neutral-400">
                  {selectedApp.companyName} • {selectedApp.location} •{" "}
                  {selectedApp.salary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close modal"
                className="shrink-0 rounded-lg p-1.5 text-neutral-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-4 text-xs">
              <div className="flex items-center justify-between gap-3 text-neutral-400">
                <span>Employment Type</span>
                <span className="text-right font-medium text-neutral-200">
                  {selectedApp.jobType} • {selectedApp.workMode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-neutral-400">
                <span>Applied Date</span>
                <span className="text-right font-medium text-neutral-200">
                  {new Date(selectedApp.appliedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-4">
              <p className="text-xs font-semibold text-neutral-300">
                Cover Letter
              </p>
              <p className="mt-2 rounded-xl border border-white/[0.07] bg-[#0b0b10] p-3.5 text-xs leading-relaxed text-neutral-400">
                {selectedApp.coverLetter}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleToggleArchive(selectedApp.id)}
                className="h-9 rounded-lg border-white/15 bg-transparent px-3.5 text-xs font-medium text-neutral-200 hover:bg-white/5 hover:text-white"
              >
                {selectedApp.archived ? (
                  <>
                    <ArchiveRestore className="mr-1.5 h-3.5 w-3.5" />
                    Restore to Active
                  </>
                ) : (
                  <>
                    <Archive className="mr-1.5 h-3.5 w-3.5" />
                    Archive Application
                  </>
                )}
              </Button>

              <Button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="h-9 rounded-lg bg-white px-4 text-xs font-semibold text-[#09090d] hover:bg-neutral-200"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}