"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, BriefcaseBusiness, Eye, MapPin, Users } from "lucide-react"
import { toast } from "sonner"

import JobDetailsDialog from "@/app/components/JobDetailsDialog"
import DeleteJobDialog from "@/app/components/DeleteJobDialog"
import { Button } from "@/components/ui/button"
import { getJobs, deleteJob } from "@/lib/api/jobs"
import { Job } from "@/types/jobs"

interface JobsClientProps {
  recruiterId: string
}

export default function JobsClient({ recruiterId }: JobsClientProps) {
  const router = useRouter()

  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState<number | null>(null)

  const [selectedJobId, setSelectedJobId] = useState("")
  const [viewOpen, setViewOpen] = useState(false)

  useEffect(() => {
    const updateCurrentTime = () => setCurrentTime(Date.now())
    const timeoutId = window.setTimeout(updateCurrentTime, 0)
    const intervalId = window.setInterval(updateCurrentTime, 60_000)

    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [])

  // Fetch all jobs
  useEffect(() => {
    let isMounted = true

    const fetchJobs = async () => {
      try {
        setLoading(true)
        setError("")

        if (!recruiterId) {
          throw new Error("Recruiter session not found")
        }

        const result = await getJobs(
          `recruiterId=${encodeURIComponent(recruiterId)}`
        )

        if (!isMounted) return

        if (Array.isArray(result)) {
          setJobs(result)
        } else if (Array.isArray(result?.data)) {
          setJobs(result.data)
        } else if (Array.isArray(result?.jobs)) {
          setJobs(result.jobs)
        } else {
          setJobs([])
        }
      } catch (err) {
        console.error("Failed to fetch jobs:", err)

        if (isMounted) {
          setError("Failed to load jobs. Please try again.")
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
  }, [recruiterId])

  // Delete job
  const handleDelete = async (id: string): Promise<boolean> => {
    try {
      setDeletingId(id)

      await deleteJob(id)

      setJobs((prevJobs) =>
        prevJobs.filter((job) => String(job._id ?? job.id) !== id)
      )

      toast.success("Job deleted successfully!")
      return true
    } catch (err) {
      console.error("Delete job error:", err)

      toast.error(err instanceof Error ? err.message : "Failed to delete job!")

      return false
    } finally {
      setDeletingId(null)
    }
  }

  // Format salary safely
  const formatSalary = (salary?: Job["salary"]) => {
    if (!salary) return "Not specified"

    const { min, max, frequency } = salary

    const hasMin = typeof min === "number" && !Number.isNaN(min)

    const hasMax = typeof max === "number" && !Number.isNaN(max)

    let rangeText = "Negotiable"

    if (hasMin && hasMax) {
      rangeText = `$${min.toLocaleString()} - $${max.toLocaleString()}`
    } else if (hasMin) {
      rangeText = `$${min.toLocaleString()}+`
    } else if (hasMax) {
      rangeText = `Up to $${max.toLocaleString()}`
    }

    return frequency ? `${rangeText} (${frequency})` : rangeText
  }

  // Format date
  const formatDate = (date?: string) => {
    if (!date) return "N/A"

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A"
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  // Format relative posted time
  const getPostedTimeAgo = (date?: string) => {
    if (!date || currentTime === null) return ""

    const diffDays = Math.floor(
      (currentTime - new Date(date).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (Number.isNaN(diffDays) || diffDays < 0) return ""
    if (diffDays === 0) return "Posted today"
    if (diffDays < 7) return `Posted ${diffDays}d ago`

    const weeks = Math.floor(diffDays / 7)
    return `Posted ${weeks}w ago`
  }

  // Open job details
  const handleOpenView = (jobId: string) => {
    setSelectedJobId(jobId)
    setViewOpen(true)
  }

  // Open the applications list for a job
  const handleViewApplications = (jobId: string) => {
    router.push(`/dashboard/recruiter/jobs/${jobId}/applications`)
  }

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Manage Jobs
            </h1>

            <p className="mt-1.5 text-sm text-neutral-400">
              Manage and track all your posted jobs.
            </p>
          </div>

          <Button
            onClick={() => router.push("/dashboard/recruiter/jobs/new")}
            className="w-full bg-[#5c53fe] text-white hover:bg-[#4b42e8] sm:w-auto"
          >
            <BriefcaseBusiness className="mr-2 h-4 w-4" />
            Post a Job
          </Button>
        </div>

        {/* Content Container */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          {/* Loading */}
          {loading && (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#5c53fe] border-t-transparent" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <p className="text-sm text-red-400">{error}</p>

              <Button
                onClick={() => window.location.reload()}
                className="mt-4 bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && jobs.length === 0 && (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <BriefcaseBusiness className="mb-4 h-12 w-12 text-neutral-500" />

              <h3 className="text-lg font-semibold">No jobs found</h3>

              <p className="mt-1.5 text-sm text-neutral-400">
                You haven&apos;t posted any jobs yet.
              </p>

              <Button
                onClick={() => router.push("/dashboard/recruiter/jobs/new")}
                className="mt-5 bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
              >
                Post Your First Job
              </Button>
            </div>
          )}

          {/* Mobile & Tablet Compact Table-Card View */}
          {!loading && !error && jobs.length > 0 && (
            <div className="divide-y divide-white/10 lg:hidden">
              {jobs.map((job, index) => {
                const jobId = String(job._id ?? job.id ?? index)
                const isExpired =
                  String(job.status ?? "").toLowerCase() === "expired" ||
                  String(job.status ?? "").toLowerCase() === "closed"

                return (
                  <div
                    key={jobId}
                    className="p-3.5 transition-colors hover:bg-[#191921] sm:p-4"
                  >
                    {/* Card Header */}
                    <div className="mb-2.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-white sm:text-base">
                          {job.title}
                        </h2>
                        <p className="truncate text-xs text-neutral-400">
                          {job.companyName}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="rounded-full border border-[#5c53fe]/25 bg-[#5c53fe]/10 px-2 py-0.5 text-[11px] font-medium text-[#a5a0ff] capitalize">
                          {job.jobType?.replaceAll("-", " ") || "N/A"}
                        </span>

                        {isExpired ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-neutral-600/40 bg-neutral-700/30 px-2 py-0.5 text-[11px] font-medium text-neutral-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mini Table Structure */}
                    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#101015] text-xs">
                      <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                        <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                          Category
                        </span>
                        <span className="truncate px-2.5 py-1.5 font-medium text-[#6ea8fe]">
                          {job.category || "Uncategorized"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                        <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                          Location
                        </span>
                        <span className="truncate px-2.5 py-1.5 text-neutral-200">
                          {job.remoteAllowed
                            ? `Remote${job.location ? ` (${job.location})` : ""}`
                            : job.location || "N/A"}
                        </span>
                      </div>

                      <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                        <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                          Salary
                        </span>
                        <span className="truncate px-2.5 py-1.5 text-neutral-200">
                          {formatSalary(job.salary)}
                        </span>
                      </div>

                      <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10">
                        <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                          Posted Date
                        </span>
                        <span className="px-2.5 py-1.5 text-neutral-200">
                          {formatDate(job.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Compact Actions */}
                    <div className="mt-2.5 flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`View ${job.title}`}
                        onClick={() => handleOpenView(jobId)}
                        className="h-7 w-7 border-white/10 bg-transparent p-0 text-neutral-300 hover:bg-[#5c53fe]/10 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`View applications for ${job.title}`}
                        onClick={() => handleViewApplications(jobId)}
                        className="h-7 border-white/10 bg-[#1e1e28] px-2 text-xs text-neutral-200 hover:bg-[#5c53fe]/15 hover:text-white"
                      >
                        <Users className="mr-1 h-3 w-3" />
                        Apps
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Edit ${job.title}`}
                        onClick={() =>
                          router.push(`/dashboard/recruiter/jobs/edit/${jobId}`)
                        }
                        className="h-7 border-white/10 bg-[#1e1e28] px-2 text-xs text-neutral-200 hover:bg-[#5c53fe]/15 hover:text-white"
                      >
                        <Pencil className="mr-1 h-3 w-3" />
                      </Button>

                      <DeleteJobDialog
                        jobId={jobId}
                        deletingId={deletingId}
                        onDelete={handleDelete}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Desktop Table View */}
          {!loading && !error && jobs.length > 0 && (
            <div className="hidden w-full overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-[#1b1b22]">
                  <tr className="border-b border-white/10">
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Role
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Company & Location
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Type
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Salary
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Applicants
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Posted
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {jobs.map((job, index) => {
                    const jobId = String(job._id ?? job.id ?? index)
                    const isExpired =
                      String(job.status ?? "").toLowerCase() === "expired" ||
                      String(job.status ?? "").toLowerCase() === "closed"
                    const applicantsCount =
                      job.applicantsCount ??
                      job.candidatesCount ??
                      job.applicationsCount ??
                      0
                    const postedTimeAgo = getPostedTimeAgo(job.createdAt)

                    return (
                      <tr
                        key={jobId}
                        className="transition-colors hover:bg-[#191922]"
                      >
                        {/* Role + Colored Category */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1e1e29] text-[#8f88ff]">
                              <BriefcaseBusiness className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {job.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs font-medium text-[#6ea8fe]">
                                {job.category || "General"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Company + Location */}
                        <td className="px-5 py-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-200">
                              {job.companyName}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-400">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                              <span className="truncate">
                                {job.remoteAllowed
                                  ? `Remote${job.location ? ` (${job.location})` : ""}`
                                  : job.location || "N/A"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Job Type Pill */}
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="inline-flex rounded-md border border-white/10 bg-[#20202b] px-2.5 py-1 text-xs font-medium text-neutral-200 capitalize">
                            {job.jobType?.replaceAll("-", " ") || "N/A"}
                          </span>
                        </td>

                        {/* Salary */}
                        <td className="px-5 py-3.5 text-sm font-medium whitespace-nowrap text-neutral-200">
                          {formatSalary(job.salary)}
                        </td>

                        {/* Applicants / Candidates — clickable link to applications */}
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            title={`View applications for ${job.title}`}
                            onClick={() => handleViewApplications(jobId)}
                            className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 transition-colors hover:text-white"
                          >
                            <Users className="h-3.5 w-3.5 text-neutral-500" />
                            <span>
                              {applicantsCount}{" "}
                              {applicantsCount === 1
                                ? "Candidate"
                                : "Candidates"}
                            </span>
                          </button>
                        </td>

                        {/* Status Badge */}
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          {isExpired ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-600/40 bg-neutral-700/30 px-2.5 py-0.5 text-xs font-medium text-neutral-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
                              Expired
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          )}
                        </td>

                        {/* Posted Date + Relative Time */}
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <p className="text-xs font-medium text-neutral-200">
                            {formatDate(job.createdAt)}
                          </p>
                          {postedTimeAgo && (
                            <p className="mt-0.5 text-[11px] text-neutral-500">
                              {postedTimeAgo}
                            </p>
                          )}
                        </td>

                        {/* Actions: Update + Delete + View */}
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              title="View Applications"
                              aria-label={`View applications for ${job.title}`}
                              onClick={() => handleViewApplications(jobId)}
                              className="h-8 border-white/10 bg-[#1e1e28] px-2.5 text-xs font-medium text-neutral-200 hover:border-[#5c53fe]/50 hover:bg-[#5c53fe]/15 hover:text-white"
                            >
                              <Users className="mr-1.5 h-3.5 w-3.5" />
                              Apps
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              title="Edit Job"
                              onClick={() =>
                                router.push(
                                  `/dashboard/recruiter/jobs/edit/${jobId}`
                                )
                              }
                              className="h-8 border-white/10 bg-[#1e1e28] px-2.5 text-xs font-medium text-neutral-200 hover:border-[#5c53fe]/50 hover:bg-[#5c53fe]/15 hover:text-white"
                            >
                              <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            </Button>

                            <DeleteJobDialog
                              jobId={jobId}
                              deletingId={deletingId}
                              onDelete={handleDelete}
                            />

                            <Button
                              size="icon"
                              variant="ghost"
                              title="View Job"
                              aria-label={`View ${job.title}`}
                              onClick={() => handleOpenView(jobId)}
                              className="h-8 w-8 text-neutral-400 hover:bg-white/10 hover:text-white"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Table Footer */}
        {!loading && !error && jobs.length > 0 && (
          <div className="mt-4 text-sm text-neutral-400">
            Showing {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          </div>
        )}
      </div>

      {/* Job Details Dialog */}
      {selectedJobId && (
        <JobDetailsDialog
          jobId={selectedJobId}
          open={viewOpen}
          onOpenChange={setViewOpen}
        />
      )}
    </section>
  )
}
