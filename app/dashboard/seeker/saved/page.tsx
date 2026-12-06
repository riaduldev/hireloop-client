"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"

import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { getSavedJobs, setJobSaved } from "@/lib/actions/jobs"
import type { Job } from "@/types/jobs"
import { Bookmark } from "lucide-react"

const SavedJobsPage = () => {
  const { data: session, isPending } = useSession()
  const router = useRouter()

  const userId = session?.user?.id || ""
  const [savedJobs, setSavedJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (isPending) return

    if (!userId) {
      router.replace(
        `/sign-in?redirectTo=${encodeURIComponent("/dashboard/seeker/saved")}`
      )
      return
    }

    let isActive = true

    getSavedJobs()
      .then((jobs) => {
        if (isActive) setSavedJobs(jobs)
      })
      .catch((err: unknown) => {
        console.error("Failed to load saved jobs:", err)
        if (isActive) {
          setError(
            err instanceof Error ? err.message : "Failed to load saved jobs"
          )
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [isPending, userId, router, reloadKey])

  const handleSaveToggle = async (jobId: string) => {
    if (removingIds[jobId]) return

    setRemovingIds((current) => ({ ...current, [jobId]: true }))
    try {
      await setJobSaved(jobId, false)
      setSavedJobs((current) =>
        current.filter((job) => String(job._id ?? job.id ?? "") !== jobId)
      )
      toast.success("Job removed from saved jobs")
    } catch (err) {
      console.error("Failed to remove saved job:", err)
      toast.error(
        err instanceof Error ? err.message : "Failed to update saved jobs"
      )
    } finally {
      setRemovingIds((current) => {
        const next = { ...current }
        delete next[jobId]
        return next
      })
    }
  }

  if (isLoading || isPending || !userId) {
    return (
      <section className="min-h-screen bg-[#08080c] text-white">
        <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 py-8 text-sm text-neutral-400 sm:px-6 lg:px-8">
          Loading saved jobs...
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="min-h-screen bg-[#08080c] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-red-500/20 bg-[#111116] px-4 py-12 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <Button
              onClick={() => {
                setError("")
                setIsLoading(true)
                setReloadKey((key) => key + 1)
              }}
              className="mt-4 rounded-lg bg-[#5c53fe] px-4 text-white transition-colors hover:bg-[#4b42e8]"
            >
              Retry
            </Button>
          </div>
        </div>
      </section>
    )
  }

  if (savedJobs.length === 0) {
    return (
      <section className="min-h-screen bg-[#08080c] text-white">
        <div className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-8 text-center sm:px-6 lg:px-8">
          <Bookmark
            className="mb-4 h-10 w-10 text-neutral-500"
            aria-hidden="true"
          />
          <h3 className="text-lg font-bold text-white">No Saved Jobs Yet</h3>
          <p className="mt-2 text-sm text-neutral-400">
            Save jobs you like from the browse page to view them here
          </p>
          <Button
            onClick={() => router.push("/browse-jobs")}
            className="mt-4 rounded-lg bg-[#5c53fe] px-4 text-white transition-colors hover:bg-[#4b42e8]"
          >
            Browse Jobs
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#08080c] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Bookmark className="h-5 w-5 text-[#8b85ff]" aria-hidden="true" />
              <h2 className="text-2xl font-bold tracking-tight">Saved Jobs</h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-400">
                {savedJobs.length} saved
              </span>
            </div>
          </div>
        </header>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111117]">
          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-neutral-400">
                  <th className="px-5 py-3.5">Job Title</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Job Type</th>
                  <th className="px-4 py-3.5">Mode</th>
                  <th className="px-4 py-3.5">Salary</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {savedJobs.map((job) => {
                  const jobKey = String(job._id ?? job.id ?? "")
                  if (!jobKey) return null
                  const salaryDisplay = job.salary
                    ? job.salary.min !== null || job.salary.max !== null
                      ? `${job.salary.min !== null ? `$${job.salary.min.toLocaleString()}` : ""}${job.salary.min !== null && job.salary.max !== null ? " - " : ""}${job.salary.max !== null ? `$${job.salary.max.toLocaleString()}` : ""}/${job.salary.frequency}`
                      : "Salary not disclosed"
                    : "Salary not displayed"

                  return (
                    <tr
                      key={jobKey}
                      className="transition-colors hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Bookmark
                            className="h-4 w-4 shrink-0 text-[#8b85ff]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">
                              {job.title}
                            </p>
                            <p className="truncate text-xs text-neutral-400">
                              {job.companyName}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-neutral-200">
                        {job.location}
                      </td>

                      <td className="px-4 py-4 text-neutral-200">
                        {job.jobType}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${job.remoteAllowed ? "bg-[#5c53fe]/15 text-[#aaa5ff]" : "bg-white/10 text-neutral-300"}`}
                        >
                          {job.remoteAllowed ? "Remote" : "On-site"}
                        </span>
                      </td>

                      <td className="px-4 py-4 font-semibold text-neutral-100">
                        {salaryDisplay}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() =>
                              router.push(
                                `/browse-jobs/${encodeURIComponent(jobKey)}`
                              )
                            }
                            className="rounded-lg border-white/10 bg-transparent text-xs text-neutral-200 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            View Job
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            type="button"
                            disabled={Boolean(removingIds[jobKey])}
                            className="text-xs text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                            onClick={() => handleSaveToggle(jobKey)}
                            aria-label={`Remove ${job.title} from saved jobs`}
                          >
                            {removingIds[jobKey] ? "Removing..." : "Remove"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact Table-Row Layout */}
          <div className="divide-y divide-white/[0.08] md:hidden">
            {savedJobs.map((job) => {
              const jobKey = String(job._id ?? job.id ?? "")
              if (!jobKey) return null
              const salaryDisplay = job.salary
                ? job.salary.min !== null || job.salary.max !== null
                  ? `${job.salary.min !== null ? `$${job.salary.min.toLocaleString()}` : ""}${job.salary.min !== null && job.salary.max !== null ? " - " : ""}${job.salary.max !== null ? `$${job.salary.max.toLocaleString()}` : ""}/${job.salary.frequency}`
                  : "Salary not disclosed"
                : "Salary not displayed"

              return (
                <div key={jobKey} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <Bookmark
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8b85ff]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {job.title}
                        </p>
                        <p className="truncate text-xs text-neutral-400">
                          {job.companyName}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${job.remoteAllowed ? "bg-[#5c53fe]/15 text-[#aaa5ff]" : "bg-white/10 text-neutral-300"}`}
                    >
                      {job.remoteAllowed ? "Remote" : "On-site"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-neutral-500">Location: </span>
                      <span className="text-neutral-200">{job.location}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Type: </span>
                      <span className="text-neutral-200">{job.jobType}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-neutral-500">Salary: </span>
                      <span className="font-semibold text-neutral-100">
                        {salaryDisplay}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={() =>
                        router.push(
                          `/browse-jobs/${encodeURIComponent(jobKey)}`
                        )
                      }
                      className="flex-1 rounded-lg border-white/10 bg-transparent text-xs text-neutral-200 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      View Job
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      disabled={Boolean(removingIds[jobKey])}
                      className="text-xs text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                      onClick={() => handleSaveToggle(jobKey)}
                      aria-label={`Remove ${job.title} from saved jobs`}
                    >
                      {removingIds[jobKey] ? "Removing..." : "Remove"}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default SavedJobsPage
