"use client"

import React, { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Bookmark,
  Calendar,
  Plus,
  RefreshCw,
  Search,
  Trophy,
} from "lucide-react"
import { toast } from "sonner"

import { Input } from "@/components/ui/input"
import { getApplications } from "@/lib/actions/applications"
import { getSavedJobs } from "@/lib/actions/jobs"
import { useSession } from "@/lib/auth-client"
import type { ApplicationData } from "@/types/jobs"

function formatApplicationDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString()
}

export default function SeekerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full flex-1 items-center justify-center bg-[#08080c] text-xs text-neutral-400">
          Loading dashboard...
        </div>
      }
    >
      <SeekerDashboardContent />
    </Suspense>
  )
}

function SeekerDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = useSession()
  const initialQuery = searchParams.get("q") || ""

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [showAllActivity, setShowAllActivity] = useState(true)
  const [savedJobCount, setSavedJobCount] = useState<number | null>(null)
  const [applications, setApplications] = useState<ApplicationData[]>([])
  const [isLoadingApplications, setIsLoadingApplications] = useState(true)

  useEffect(() => {
    const userId = session?.user?.id
    if (isPending || !userId) return

    let isActive = true

    getSavedJobs()
      .then((jobs) => {
        if (isActive) setSavedJobCount(jobs.length)
      })
      .catch((error: unknown) => {
        console.error("Failed to load saved job count:", error)
        if (isActive) toast.error("Could not load your saved jobs")
      })

    return () => {
      isActive = false
    }
  }, [isPending, session?.user?.id])

  useEffect(() => {
    const userId = session?.user?.id
    if (isPending || !userId) return

    let isActive = true

    getApplications(`applicantId=${encodeURIComponent(userId)}`)
      .then((items) => {
        if (isActive) setApplications(items)
      })
      .catch((error: unknown) => {
        console.error("Failed to load dashboard applications:", error)
        if (isActive) toast.error("Could not load your applications")
      })
      .finally(() => {
        if (isActive) setIsLoadingApplications(false)
      })

    return () => {
      isActive = false
    }
  }, [isPending, session?.user?.id])

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = applications
      .filter(
        (application) =>
          !q ||
          application.jobTitle.toLowerCase().includes(q) ||
          application.companyName.toLowerCase().includes(q) ||
          String(application.status).toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
      )

    return showAllActivity ? filtered : filtered.slice(0, 3)
  }, [applications, searchQuery, showAllActivity])

  const interviewCount = applications.filter(
    (application) => String(application.status).toLowerCase() === "interview"
  ).length
  const offerCount = applications.filter(
    (application) => String(application.status).toLowerCase() === "offered"
  ).length

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    router.push(`/browse-jobs?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="relative flex min-h-screen w-full flex-1 flex-col overflow-x-hidden bg-[#08080c] text-white">
      {/* Top Bar */}
      <header className="flex h-14 w-full items-center justify-between gap-3 border-b border-white/[0.07] px-3.5 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearchSubmit}
          className="relative max-w-[300px] min-w-0 flex-1"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for opportunities..."
            className="h-8 w-full rounded-md border-white/[0.08] bg-[#111117] pl-8 text-xs text-white placeholder:text-neutral-500 focus-visible:border-white/20 focus-visible:ring-0"
          />
        </form>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-tr from-sky-500/30 to-indigo-400/30 text-[11px] font-bold text-white">
            {session?.user?.name?.trim().charAt(0).toUpperCase() || "U"}
          </div>
        </div>
      </header>

      {/* Main Full-Width Content */}
      <main className="w-full flex-1 px-3.5 py-6 sm:px-6 lg:px-8">
        {/* 4 KPI Summary Cards */}
        <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Link
            href="/dashboard/seeker/saved"
            className="group rounded-xl border border-white/[0.08] bg-[#111117] p-4 transition-colors hover:border-white/15 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                Saved Jobs
              </span>
              <Bookmark className="h-4 w-4 text-neutral-500 transition-colors group-hover:text-neutral-300" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {savedJobCount ?? "—"}
            </p>
          </Link>

          <Link
            href="/dashboard/seeker/applications"
            className="group rounded-xl border border-white/[0.08] bg-[#111117] p-4 transition-colors hover:border-white/15 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                Applications Submitted
              </span>
              <span className="text-xs text-neutral-400 transition-transform group-hover:translate-x-0.5">
                ➤
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {isLoadingApplications ? "—" : applications.length}
            </p>
          </Link>

          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                Interviews Scheduled
              </span>
              <Calendar className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {isLoadingApplications ? "—" : interviewCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                Offers Received
              </span>
              <Trophy className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {isLoadingApplications ? "—" : offerCount}
            </p>
          </div>
        </div>

        {/* Recent Activity Section */}
        <section className="mt-7 w-full">
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              Recent Activity
            </h1>

            <button
              type="button"
              onClick={() => setShowAllActivity((prev) => !prev)}
              className="text-xs font-medium text-neutral-400 transition-colors hover:text-white"
            >
              {showAllActivity ? "View All Activity" : "Show Recent"}
            </button>
          </div>

          {isLoadingApplications ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#101016] px-4 py-10 text-center text-xs text-neutral-400">
              Loading recent applications...
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#101016] px-4 py-10 text-center text-xs text-neutral-400">
              {searchQuery
                ? "No matching applications found."
                : "You have not applied to any jobs yet."}
            </div>
          ) : (
            <div className="w-full space-y-2.5">
              {filteredActivities.map((item) => (
                <div
                  key={`${item.jobId}-${item.appliedAt}`}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#101016] px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#171720]">
                      <RefreshCw className="h-3.5 w-3.5 text-neutral-300" />
                    </div>

                    <p className="min-w-0 text-xs text-neutral-300">
                      Application for{" "}
                      <span className="font-semibold text-white">
                        {item.jobTitle}
                      </span>{" "}
                      at{" "}
                      <span className="font-semibold text-white">
                        {item.companyName}
                      </span>{" "}
                      is{" "}
                      <span className="font-medium text-amber-400">
                        {item.status}
                      </span>
                    </p>
                  </div>

                  <span className="shrink-0 pl-10 text-[11px] text-neutral-500 sm:pl-0">
                    {formatApplicationDate(item.appliedAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Bottom-Right Floating Action Button */}
      <button
        type="button"
        aria-label="Quick action"
        onClick={() => router.push("/browse-jobs")}
        className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#09090d] shadow-lg transition-transform hover:scale-105 hover:bg-neutral-200 active:scale-95 sm:right-7 sm:bottom-7"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  )
}
