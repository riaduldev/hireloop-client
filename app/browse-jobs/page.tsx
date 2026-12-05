"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { getJobs } from "@/lib/api/jobs"
import type { Job } from "@/types/jobs"
import { getSavedJobs, setJobSaved } from "@/lib/actions/jobs"
import { useSession } from "@/lib/auth-client"
import { toast } from "sonner"
import Link from "next/link"

const CATEGORIES = [
  "engineering-tech",
  "design",
  "marketing",
  "finance",
  "sales",
]

const JOB_TYPES = ["Full time", "Part time", "Contract", "Internship"]

const JOBS_PER_PAGE = 6

function getCategoryDisplay(cat: string) {
  return cat.replaceAll("-", " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

function getCompanyInitials(companyName?: string) {
  if (!companyName) return "HL"
  const parts = companyName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export default function BrowseJobsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090d] py-16 text-center text-sm text-neutral-400">
          Loading jobs...
        </div>
      }
    >
      <BrowseJobsContent />
    </Suspense>
  )
}

function BrowseJobsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = useSession()
  const userId = session?.user?.id

  // Draft filter states
  const [query, setQuery] = useState(
    () => searchParams.get("q") || searchParams.get("search") || ""
  )
  const [categoryFilter, setCategoryFilter] = useState(
    () => searchParams.get("category") || ""
  )
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>(() => {
    const raw = searchParams.get("jobType") || ""
    return raw ? raw.split(",").filter(Boolean) : []
  })
  const [locationFilter, setLocationFilter] = useState(
    () => searchParams.get("location") || ""
  )
  const [remoteFilter, setRemoteFilter] = useState(
    () => searchParams.get("remoteAllowed") === "true"
  )
  const [sortBy, setSortBy] = useState(
    () => searchParams.get("sort") || "recent"
  )

  // Jobs & UI states
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({})
  const [savedOwnerId, setSavedOwnerId] = useState("")
  const [savedJobsLoaded, setSavedJobsLoaded] = useState(false)
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({})

  const [appliedParams, setAppliedParams] = useState(() =>
    searchParams.toString()
  )

  const buildSearchParams = (
    nextJobTypes = selectedJobTypes,
    nextSort = sortBy
  ) => {
    const params = new URLSearchParams()

    if (query.trim()) params.set("search", query.trim())
    if (categoryFilter) params.set("category", categoryFilter)
    if (nextJobTypes.length > 0) params.set("jobType", nextJobTypes.join(","))
    if (locationFilter.trim()) params.set("location", locationFilter.trim())
    if (remoteFilter) params.set("remoteAllowed", "true")
    if (nextSort && nextSort !== "recent") params.set("sort", nextSort)

    return params.toString()
  }

  const applyFilters = (nextJobTypes = selectedJobTypes, nextSort = sortBy) => {
    const params = buildSearchParams(nextJobTypes, nextSort)
    setCurrentPage(1)
    setAppliedParams(params)
    router.push(params ? `/browse-jobs?${params}` : "/browse-jobs")
  }

  const toggleJobType = (type: string) => {
    const updated = selectedJobTypes.includes(type)
      ? selectedJobTypes.filter((item) => item !== type)
      : [...selectedJobTypes, type]

    setSelectedJobTypes(updated)
    applyFilters(updated, sortBy)
  }

  const handleSortChange = (nextSort: string | null) => {
    const sort = nextSort || "recent"

    setSortBy(sort)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setQuery("")
    setCategoryFilter("")
    setSelectedJobTypes([])
    setLocationFilter("")
    setRemoteFilter(false)
    setSortBy("recent")
    setCurrentPage(1)
    setAppliedParams("")
    router.push("/browse-jobs")
  }

  const toggleBookmark = async (id: string) => {
    if (!userId) {
      const redirectTo = encodeURIComponent("/browse-jobs")
      router.push(`/sign-in?redirectTo=${redirectTo}`)
      return
    }

    if (savingIds[id]) return

    const currentlySaved = savedOwnerId === userId && Boolean(savedIds[id])
    const nextSaved = !currentlySaved
    setSavingIds((prev) => ({ ...prev, [id]: true }))

    try {
      const result = await setJobSaved(id, nextSaved)
      setSavedOwnerId(userId)
      setSavedIds((prev) => ({ ...prev, [id]: result.saved }))
      toast.success(
        result.saved ? "Job added to saved jobs" : "Job removed from saved jobs"
      )
    } catch (err) {
      console.error("Failed to update saved job:", err)
      toast.error(
        err instanceof Error ? err.message : "Could not update saved job"
      )
    } finally {
      setSavingIds((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
  }

  useEffect(() => {
    if (isSessionPending || !userId) return

    let isActive = true

    getSavedJobs()
      .then((savedJobs) => {
        if (!isActive) return

        const nextSavedIds: Record<string, boolean> = {}
        for (const job of savedJobs) {
          const id = job._id ?? job.id
          if (id !== undefined) nextSavedIds[String(id)] = true
        }

        setSavedIds(nextSavedIds)
        setSavedOwnerId(userId)
      })
      .catch((err: unknown) => {
        console.error("Failed to load saved jobs:", err)
        if (isActive) {
          setSavedIds({})
          setSavedOwnerId(userId)
          toast.error(
            err instanceof Error ? err.message : "Could not load saved jobs"
          )
        }
      })
      .finally(() => {
        if (isActive) setSavedJobsLoaded(true)
      })

    return () => {
      isActive = false
    }
  }, [isSessionPending, userId])

  useEffect(() => {
    let isMounted = true

    const fetchJobs = async () => {
      try {
        setLoading(true)
        setError("")

        const data = await getJobs(appliedParams)

        if (isMounted) {
          if (Array.isArray(data)) {
            setJobs(data)
          } else if (Array.isArray(data?.data)) {
            setJobs(data.data)
          } else if (Array.isArray(data?.jobs)) {
            setJobs(data.jobs)
          } else {
            setJobs([])
          }
        }
      } catch (err) {
        console.error("Failed to fetch jobs:", err)
        if (isMounted) {
          setError("Something went wrong while fetching jobs.")
          setJobs([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchJobs()

    return () => {
      isMounted = false
    }
  }, [appliedParams])

  // Client-side filter fallback + sort so multi-select jobType and sort always work smoothly
  const filteredAndSortedJobs = useMemo(() => {
    const q = query.trim().toLowerCase()
    const loc = locationFilter.trim().toLowerCase()

    const list = jobs.filter((job) => {
      if (q) {
        const titleMatch = job.title?.toLowerCase().includes(q)
        const companyMatch = job.companyName?.toLowerCase().includes(q)
        const descMatch = job.description?.toLowerCase().includes(q)
        if (!titleMatch && !companyMatch && !descMatch) return false
      }

      if (categoryFilter && job.category !== categoryFilter) {
        return false
      }

      if (selectedJobTypes.length > 0) {
        const normalizedJobType = (job.jobType || "").toLowerCase()
        const matchesAny = selectedJobTypes.some(
          (t) => t.toLowerCase() === normalizedJobType
        )
        if (!matchesAny) return false
      }

      if (loc && !job.location?.toLowerCase().includes(loc)) {
        return false
      }

      if (remoteFilter && !job.remoteAllowed) {
        return false
      }

      return true
    })

    const getMaxSalary = (job: Job) => job.salary?.max ?? job.salary?.min ?? 0

    if (sortBy === "salary-high") {
      return [...list].sort((a, b) => getMaxSalary(b) - getMaxSalary(a))
    }

    if (sortBy === "salary-low") {
      return [...list].sort((a, b) => getMaxSalary(a) - getMaxSalary(b))
    }

    return list
  }, [
    jobs,
    query,
    categoryFilter,
    selectedJobTypes,
    locationFilter,
    remoteFilter,
    sortBy,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedJobs.length / JOBS_PER_PAGE)
  )

  const paginatedJobs = useMemo(() => {
    const startIndex = (currentPage - 1) * JOBS_PER_PAGE
    return filteredAndSortedJobs.slice(startIndex, startIndex + JOBS_PER_PAGE)
  }, [filteredAndSortedJobs, currentPage])

  const getJobTypeCount = (type: string) =>
    jobs.filter(
      (job) => (job.jobType || "").toLowerCase() === type.toLowerCase()
    ).length

  return (
    <section className="min-h-screen bg-[#09090d] py-6 text-white sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            applyFilters()
          }}
          className="mb-6 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#111116] p-2.5 sm:flex-row sm:items-center sm:p-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by job title, keywords..."
              className="h-11 w-full border-transparent bg-transparent pl-10 text-sm text-white placeholder:text-neutral-500 focus-visible:border-white/15 focus-visible:ring-0"
            />
          </div>

          <Button
            type="submit"
            className="h-11 w-full shrink-0 rounded-lg bg-white px-6 text-sm font-semibold text-[#09090d] transition-colors hover:bg-neutral-200 sm:w-auto"
          >
            Search Jobs
          </Button>
        </form>

        {/* Main Sidebar + Job List Layout */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Filter Sidebar */}
          <aside className="w-full shrink-0 rounded-xl border border-white/[0.08] bg-[#111116] p-5 lg:w-[250px]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-neutral-400 transition-colors hover:text-white"
              >
                Clear All
              </button>
            </div>

            {/* Job Type Checkboxes */}
            <div className="border-b border-white/[0.08] pb-5">
              <p className="mb-3 text-xs font-semibold tracking-wide text-neutral-200">
                Job Type
              </p>

              <div className="space-y-2.5">
                {JOB_TYPES.map((type) => {
                  const checked = selectedJobTypes.includes(type)
                  const count = getJobTypeCount(type)

                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleJobType(type)}
                      className="flex w-full items-center justify-between text-left text-sm transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            checked
                              ? "border-white bg-white text-[#09090d]"
                              : "border-white/20 bg-transparent text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                        <span
                          className={
                            checked
                              ? "font-medium text-white"
                              : "text-neutral-300"
                          }
                        >
                          {type}
                        </span>
                      </span>

                      <span className="text-xs text-neutral-500">{count}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Category & Location */}
            <div className="space-y-4 pt-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                  Category
                </label>
                <Select
                  value={categoryFilter || "all"}
                  onValueChange={(value) => {
                    const nextCat = !value || value === "all" ? "" : value
                    setCategoryFilter(nextCat)
                  }}
                >
                  <SelectTrigger className="h-10 w-full border-white/10 bg-[#17171e] text-xs text-white focus:ring-white/20">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#14141a] text-white">
                    <SelectItem value="all">All Categories</SelectItem>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {getCategoryDisplay(cat)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                  Location
                </label>
                <Input
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="City or region"
                  className="h-10 w-full border-white/10 bg-[#17171e] text-xs text-white placeholder:text-neutral-500 focus-visible:ring-white/20"
                />
              </div>

              <button
                type="button"
                onClick={() => setRemoteFilter((prev) => !prev)}
                className="flex w-full items-center gap-2.5 pt-1 text-left text-xs text-neutral-300"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    remoteFilter
                      ? "border-white bg-white text-[#09090d]"
                      : "border-white/20 bg-transparent text-transparent"
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span>Remote jobs only</span>
              </button>

              <Button
                type="button"
                onClick={() => applyFilters()}
                className="mt-2 h-9 w-full rounded-lg bg-[#5c53fe] text-xs font-medium text-white hover:bg-[#4c43ed]"
              >
                Apply Filters
              </Button>
            </div>
          </aside>

          {/* Right Job Listings Column */}
          <div className="min-w-0 flex-1">
            {/* Results Header & Sort */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                {loading
                  ? "Finding Jobs..."
                  : `Found ${filteredAndSortedJobs.length.toLocaleString()} Professional Jobs`}
              </h1>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs text-neutral-400">Sort By:</span>
                <Select value={sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger className="h-9 w-[150px] border-white/10 bg-[#111116] text-xs font-medium text-white focus:ring-white/20">
                    <SelectValue placeholder="Most Recent" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#14141a] text-white">
                    <SelectItem value="recent">Most Recent</SelectItem>
                    <SelectItem value="salary-high">
                      Salary: High to Low
                    </SelectItem>
                    <SelectItem value="salary-low">
                      Salary: Low to High
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="space-y-3.5">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-[112px] animate-pulse rounded-xl border border-white/[0.06] bg-[#111116] p-5"
                  />
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="rounded-xl border border-red-500/20 bg-[#111116] px-4 py-12 text-center">
                <p className="text-sm text-red-400">{error}</p>
                <Button
                  type="button"
                  onClick={() => applyFilters()}
                  className="mt-4 bg-[#5c53fe] text-xs text-white hover:bg-[#4c43ed]"
                >
                  Try Again
                </Button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && paginatedJobs.length === 0 && (
              <div className="rounded-xl border border-white/[0.08] bg-[#111116] px-4 py-14 text-center">
                <p className="text-sm font-medium text-neutral-200">
                  No jobs found matching your criteria.
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Try clearing or adjusting your filters.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="mt-4 border-white/15 bg-transparent text-xs text-white hover:bg-white/5"
                >
                  Reset Filters
                </Button>
              </div>
            )}

            {/* Job Cards List */}
            {!loading && !error && paginatedJobs.length > 0 && (
              <div className="space-y-3.5">
                {paginatedJobs.map((job, idx) => {
                  const jobId =
                    job._id ?? (job.id !== undefined ? String(job.id) : "")
                  const jobKey = jobId || `job-${idx}`
                  const isSaved =
                    savedOwnerId === userId && Boolean(savedIds[jobId])
                  const isSaving = Boolean(savingIds[jobId])

                  const metaParts = [
                    job.companyName,
                    job.location,
                    job.remoteAllowed ? "Remote" : null,
                  ].filter(Boolean)

                  return (
                    <article
                      key={jobKey}
                      className="group rounded-xl border border-white/[0.08] bg-[#111116] p-4 transition-colors hover:border-white/20 hover:bg-[#15151c] sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <Link
                          href={
                            jobId
                              ? `/browse-jobs/${encodeURIComponent(jobId)}`
                              : "#"
                          }
                          aria-disabled={!jobId}
                          tabIndex={jobId ? undefined : -1}
                          onClick={(event) => {
                            if (!jobId) event.preventDefault()
                          }}
                          className="flex min-w-0 flex-1 items-start gap-3.5 sm:gap-4"
                        >
                          {/* Company Avatar Badge */}
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#181822] text-xs font-bold tracking-wider text-neutral-200">
                            {getCompanyInitials(job.companyName)}
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-base font-semibold text-white transition-colors group-hover:text-[#a8a3ff]">
                              {job.title}
                            </h3>

                            <p className="mt-0.5 truncate text-xs text-neutral-400">
                              {metaParts.join(" • ")}
                            </p>
                          </div>
                        </Link>

                        {/* Bookmark Button */}
                        <button
                          type="button"
                          aria-pressed={isSaved}
                          aria-label={isSaved ? "Remove bookmark" : "Save job"}
                          disabled={
                            !jobId ||
                            isSaving ||
                            (Boolean(userId) &&
                              (savedOwnerId !== userId || !savedJobsLoaded))
                          }
                          onClick={() => void toggleBookmark(jobId)}
                          className="shrink-0 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              isSaved ? "fill-[#5c53fe] text-[#5c53fe]" : ""
                            } ${isSaving ? "animate-pulse" : ""}`}
                          />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* Pagination Footer */}
            {!loading && !error && filteredAndSortedJobs.length > 0 && (
              <div className="mt-7 flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  aria-label="First page"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-[#111116] text-neutral-400 transition-colors hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronsLeft className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-[#111116] text-neutral-400 transition-colors hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((pageNum) => {
                  const active = pageNum === currentPage
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-8 min-w-8 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-white bg-white text-[#09090d]"
                          : "border-white/[0.08] bg-[#111116] text-neutral-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  aria-label="Next page"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-[#111116] text-neutral-400 transition-colors hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  aria-label="Last page"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-[#111116] text-neutral-400 transition-colors hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronsRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
