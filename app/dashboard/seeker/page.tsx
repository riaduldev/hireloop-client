"use client"

import React, { Suspense, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Bell,
  Bookmark,
  Calendar,
  Mail,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Trophy,
} from "lucide-react"
import { toast } from "sonner"

import { Input } from "@/components/ui/input"

type ActivityItem = {
  id: string
  type: "status" | "alert" | "message"
  timeAgo: string
  jobTitle?: string
  company?: string
  statusText?: string
  senderName?: string
  senderRole?: string
  rawText: string
}

const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    type: "status",
    timeAgo: "2 hours ago",
    jobTitle: "Senior Product Designer",
    company: "TechFlow",
    statusText: "Under Review",
    rawText: "Application for Senior Product Designer at TechFlow updated to Under Review",
  },
  {
    id: "act-2",
    type: "alert",
    timeAgo: "5 hours ago",
    jobTitle: "Lead Frontend Engineer",
    company: "FinGrid",
    rawText: "New Job Alert: Lead Frontend Engineer at FinGrid matches your profile.",
  },
  {
    id: "act-3",
    type: "message",
    timeAgo: "1 day ago",
    senderName: "Sarah Jenkins",
    senderRole: "Hiring Manager at CloudOps",
    rawText: "You have a new message from Sarah Jenkins (Hiring Manager at CloudOps).",
  },
  {
    id: "act-4",
    type: "status",
    timeAgo: "2 hours ago",
    jobTitle: "Senior Product Designer",
    company: "TechFlow",
    statusText: "Under Review",
    rawText: "Application for Senior Product Designer at TechFlow updated to Under Review",
  },
  {
    id: "act-5",
    type: "alert",
    timeAgo: "5 hours ago",
    jobTitle: "Lead Frontend Engineer",
    company: "FinGrid",
    rawText: "New Job Alert: Lead Frontend Engineer at FinGrid matches your profile.",
  },
  {
    id: "act-6",
    type: "message",
    timeAgo: "1 day ago",
    senderName: "Sarah Jenkins",
    senderRole: "Hiring Manager at CloudOps",
    rawText: "You have a new message from Sarah Jenkins (Hiring Manager at CloudOps).",
  },
]

function getActivityIcon(type: ActivityItem["type"]) {
  switch (type) {
    case "status":
      return <RefreshCw className="h-3.5 w-3.5 text-neutral-300" />
    case "alert":
      return <Megaphone className="h-3.5 w-3.5 text-emerald-400" />
    case "message":
      return <Mail className="h-3.5 w-3.5 text-neutral-300" />
  }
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
  const initialQuery = searchParams.get("q") || ""

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [showAllActivity, setShowAllActivity] = useState(true)

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const baseList = showAllActivity
      ? INITIAL_ACTIVITIES
      : INITIAL_ACTIVITIES.slice(0, 3)

    if (!q) return baseList

    return baseList.filter((item) => item.rawText.toLowerCase().includes(q))
  }, [searchQuery, showAllActivity])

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
          className="relative min-w-0 flex-1 max-w-[300px]"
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
          <button
            type="button"
            aria-label="Messages"
            onClick={() => toast("You have 1 new message from Sarah Jenkins")}
            className="relative flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Mail className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>

          <button
            type="button"
            aria-label="Notifications"
            onClick={() => toast("New job alert: Lead Frontend Engineer at FinGrid")}
            className="relative flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </button>

          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-tr from-sky-500/30 to-indigo-400/30 text-[11px] font-bold text-white">
            R
          </div>
        </div>
      </header>

      {/* Main Full-Width Content */}
      <main className="w-full flex-1 px-3.5 py-6 sm:px-6 lg:px-8">
        {/* 4 KPI Summary Cards */}
        <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Link
            href="/saved-jobs"
            className="group rounded-xl border border-white/[0.08] bg-[#111117] p-4 transition-colors hover:border-white/15 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-400">
                Saved Jobs
              </span>
              <Bookmark className="h-4 w-4 text-neutral-500 transition-colors group-hover:text-neutral-300" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              12
            </p>
          </Link>

          <Link
            href="/applications"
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
              24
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
              3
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
              1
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

          {filteredActivities.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#101016] px-4 py-10 text-center text-xs text-neutral-400">
              No matching activity found.
            </div>
          ) : (
            <div className="w-full space-y-2.5">
              {filteredActivities.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toast(item.rawText)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      toast(item.rawText)
                    }
                  }}
                  className="flex cursor-pointer flex-col justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#101016] px-4 py-3.5 transition-colors hover:border-white/[0.14] hover:bg-[#14141c] sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#171720]">
                      {getActivityIcon(item.type)}
                    </div>

                    <p className="min-w-0 text-xs text-neutral-300">
                      {item.type === "status" && (
                        <>
                          Application for{" "}
                          <span className="font-semibold text-white">
                            {item.jobTitle}
                          </span>{" "}
                          at{" "}
                          <span className="font-semibold text-white">
                            {item.company}
                          </span>{" "}
                          updated to{" "}
                          <span className="font-medium text-amber-400">
                            &lsquo;{item.statusText}&rsquo;
                          </span>
                        </>
                      )}

                      {item.type === "alert" && (
                        <>
                          New Job Alert:{" "}
                          <span className="font-semibold text-white">
                            {item.jobTitle}
                          </span>{" "}
                          at{" "}
                          <span className="font-semibold text-white">
                            {item.company}
                          </span>{" "}
                          matches your profile.
                        </>
                      )}

                      {item.type === "message" && (
                        <>
                          You have a new message from{" "}
                          <span className="font-semibold text-white">
                            {item.senderName}
                          </span>{" "}
                          <span className="text-neutral-500">
                            ({item.senderRole}).
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <span className="shrink-0 pl-10 text-[11px] text-neutral-500 sm:pl-0">
                    {item.timeAgo}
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