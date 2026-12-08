"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Clock,
  DollarSign,
  ExternalLink,
  Gift,
  HeartPulse,
  Laptop,
  MapPin,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { getJobById } from "@/lib/api/jobs"
import type { Job } from "@/types/jobs"
import { useSession } from "@/lib/auth-client"
import { applyToJob, getApplicationsCount } from "@/lib/api/applications"
import { getSavedJobs, setJobSaved } from "@/lib/actions/jobs"
import { getUserPremiumById } from "@/lib/api/users"

interface ExtendedJob extends Job {
  experience?: string
  companySize?: string
  industry?: string
  companyWebsite?: string
  companyBanner?: string
  skills?: string[]
  benefits?: string[]
}

function formatSalaryRange(salary?: Job["salary"]) {
  if (!salary) return "Competitive"

  const { min, max, frequency } = salary
  const hasMin = typeof min === "number" && !Number.isNaN(min) && min > 0
  const hasMax = typeof max === "number" && !Number.isNaN(max) && max > 0

  const formatVal = (val: number) => `$${val.toLocaleString()}`

  let range = ""
  if (hasMin && hasMax) {
    range = `${formatVal(min)} – ${formatVal(max)}`
  } else if (hasMin) {
    range = `${formatVal(min)}+`
  } else if (hasMax) {
    range = `Up to ${formatVal(max)}`
  } else {
    return "Competitive"
  }

  if (frequency === "per hour") return `${range}/hr`
  if (frequency === "per month") return `${range}/mo`
  if (frequency === "per year") return `${range}/yr`
  return range
}

function getInitials(name?: string) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return "HL"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function getCompanyWebsite(website?: string) {
  if (!website) return null

  try {
    const url = new URL(
      /^https?:\/\//i.test(website) ? website : `https://${website}`
    )
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isExtendedJob(value: unknown): value is ExtendedJob {
  if (!isRecord(value)) return false

  const salary = value.salary
  const hasValidSalary =
    isRecord(salary) &&
    (typeof salary.min === "number" || salary.min === null) &&
    (typeof salary.max === "number" || salary.max === null) &&
    typeof salary.frequency === "string"

  return (
    typeof value.title === "string" &&
    typeof value.companyName === "string" &&
    typeof value.category === "string" &&
    typeof value.jobType === "string" &&
    typeof value.remoteAllowed === "boolean" &&
    typeof value.location === "string" &&
    hasValidSalary
  )
}

export default function JobDetailPage() {
  const params = useParams<{ id: string }>()
  const jobId = params?.id ?? ""

  if (!jobId) {
    return null
  }

  return <JobDetailContent key={jobId} jobId={jobId} />
}

function JobDetailContent({ jobId }: { jobId: string }) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = useSession()
  const user = session?.user

  const [job, setJob] = useState<ExtendedJob | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const [savedByUser, setSavedByUser] = useState(false)
  const [savedOwnerId, setSavedOwnerId] = useState("")
  const [isSavingBookmark, setIsSavingBookmark] = useState(false)

  const [appliedByUser, setAppliedByUser] = useState(false)
  const [appliedOwnerId, setAppliedOwnerId] = useState("")
  const [isApplying, setIsApplying] = useState(false)

  useEffect(() => {
    let isActive = true

    const fetchJob = async () => {
      try {
        const response: unknown = await getJobById(jobId)
        const resolvedJob = isRecord(response)
          ? (response.data ?? response)
          : response

        if (!isExtendedJob(resolvedJob)) {
          throw new Error("The job response did not contain a valid listing.")
        }

        if (isActive) {
          setJob(resolvedJob)
        }
      } catch (err) {
        console.error("Failed to load job details:", err)
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load job details right now."
          )
          setJob(null)
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void fetchJob()

    return () => {
      isActive = false
    }
  }, [jobId])

  useEffect(() => {
    if (!user?.id) return

    let isActive = true

    getApplicationsCount(`applicantId=${user.id}&jobId=${jobId}`)
      .then((res) => {
        if (!isActive) return
        setAppliedByUser(Boolean(res?.count && res.count > 0))
        setAppliedOwnerId(user.id)
      })
      .catch((err: unknown) => {
        console.error("Failed to check existing application:", err)
        if (isActive) {
          setAppliedByUser(false)
          setAppliedOwnerId(user.id)
        }
      })

    return () => {
      isActive = false
    }
  }, [jobId, user?.id])

  useEffect(() => {
    if (!user?.id) return

    let isActive = true

    getSavedJobs()
      .then((savedJobs) => {
        if (!isActive) return
        setSavedByUser(
          savedJobs.some(
            (savedJob) => String(savedJob._id ?? savedJob.id ?? "") === jobId
          )
        )
        setSavedOwnerId(user.id)
      })
      .catch((err: unknown) => {
        console.error("Failed to load saved job status:", err)
        if (isActive) {
          setSavedByUser(false)
          setSavedOwnerId(user.id)
        }
      })

    return () => {
      isActive = false
    }
  }, [jobId, user?.id])

  const salaryText = formatSalaryRange(job?.salary)
  const skillTags = Array.isArray(job?.skills) ? job.skills : []
  const benefitItems = Array.isArray(job?.benefits) ? job.benefits : []

  const isSaved = Boolean(user?.id) && savedOwnerId === user?.id && savedByUser
  const hasApplied =
    Boolean(user?.id) && appliedOwnerId === user?.id && appliedByUser

  const getBenefitIcon = (index: number) => {
    const icons = [HeartPulse, Gift, Laptop, Sparkles]
    const IconComponent = icons[index % icons.length]
    return <IconComponent className="h-4 w-4 text-neutral-400" />
  }

  const handleApply = async () => {
    if (isSessionPending || isApplying) return

    if (!user) {
      const redirectTo = encodeURIComponent(`/browse-jobs/${jobId}`)
      router.push(`/sign-in?redirectTo=${redirectTo}`)
      return
    }

    if (user.role !== "seeker") {
      toast.info("Only job seekers can apply for jobs.")
      return
    }

    if (hasApplied) {
      toast.error("You have already applied for this job.")
      return
    }

    setIsApplying(true)
    try {
      const existingApplication = await getApplicationsCount(
        `applicantId=${user.id}&jobId=${jobId}`
      )

      if (existingApplication.count > 0) {
        setAppliedByUser(true)
        setAppliedOwnerId(user.id)
        toast.error("You have already applied for this job.")
        return
      }

      const countResult = await getApplicationsCount(`applicantId=${user.id}`)
      const premiumResult = await getUserPremiumById(user.id)

      if (!premiumResult.premium && countResult.count >= 10) {
        toast.error("You have reached the maximum limit of 10 jobs.")
        router.push("/payment?plan=premium&billing=monthly")
        return
      }

      const application = {
        id: jobId,
        userId: user.id,
        applicantId: user.id,
        jobId,
        jobTitle: job?.title || "",
        jobType: job?.jobType || "Full time",
        workMode: job?.remoteAllowed ? "Remote" : "On-site",
        companyName: job?.companyName || "",
        location: job?.location || "",
        status: "Applied" as const,
        appliedLabel: "Applied",
        appliedAt: new Date().toISOString(),
        archived: false,
        coverLetter: "",
        salary: job?.salary
          ? `${job.salary.min} - ${job.salary.max}/${job.salary.frequency}`
          : "",
      }

      const result = await applyToJob(application)

      if (result.insertedId) {
        setAppliedByUser(true)
        setAppliedOwnerId(user.id)
        toast.success("Application submitted successfully!")
        router.push("/browse-jobs")
        return
      }

      toast.error("Could not confirm your application. Please try again.")
    } catch (err) {
      console.error("Failed to submit job application:", err)
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not submit your application. Please try again."
      )
    } finally {
      setIsApplying(false)
    }
  }

  const handleBookmark = async () => {
    if (isSessionPending || isSavingBookmark) return

    if (!user) {
      const redirectTo = encodeURIComponent(`/browse-jobs/${jobId}`)
      router.push(`/sign-in?redirectTo=${redirectTo}`)
      return
    }

    if (!job) return

    const next = !isSaved
    setIsSavingBookmark(true)
    try {
      const result = await setJobSaved(jobId, next)
      setSavedByUser(result.saved)
      setSavedOwnerId(user.id)
      toast.success(
        result.saved ? "Job added to saved jobs" : "Job removed from saved jobs"
      )
    } catch (err) {
      console.error("Failed to update saved job:", err)
      toast.error(
        err instanceof Error ? err.message : "Could not update saved job"
      )
    } finally {
      setIsSavingBookmark(false)
    }
  }

  if (isLoading) {
    return (
      <section className="min-h-screen bg-[#09090d] py-8 text-white sm:py-10">
        <div className="mx-auto max-w-6xl space-y-5 px-4 sm:px-6 lg:px-8">
          <div className="h-28 animate-pulse rounded-2xl border border-white/[0.08] bg-[#111116]" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse rounded-xl border border-white/[0.08] bg-[#111116]"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-2xl border border-white/[0.08] bg-[#111116] lg:col-span-8" />
            <div className="h-80 animate-pulse rounded-2xl border border-white/[0.08] bg-[#111116] lg:col-span-4" />
          </div>
        </div>
      </section>
    )
  }

  if (error || !job) {
    return (
      <section className="flex min-h-screen items-center bg-[#09090d] px-4 py-12 text-white">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111116] p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#181820] text-neutral-300">
            <Briefcase className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-white">
            {error ? "Unable to Load Job" : "Job Not Found"}
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            {error ||
              "The job you're looking for doesn't exist or may have been closed."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/browse-jobs"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-white px-5 text-xs font-semibold text-[#09090d] hover:bg-neutral-200"
            >
              Browse All Jobs
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const companyName = job.companyName || "Hiring Company"
  const locationText =
    job.location || (job.remoteAllowed ? "Remote" : "Not specified")
  const jobTypeText = job.jobType || "Not specified"
  const experienceText = job.experience || "Not specified"
  const companyWebsite = getCompanyWebsite(job.companyWebsite)

  return (
    <section className="min-h-screen bg-[#09090d] py-6 text-white sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4">
          <Link
            href="/browse-jobs"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Jobs</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#17171f] text-sm font-bold tracking-wider text-neutral-200 sm:h-16 sm:w-16">
                {getInitials(companyName)}
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {job.title}
                </h1>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-400 sm:text-sm">
                  <span className="font-medium text-neutral-300">
                    {companyName}
                  </span>
                  {job.category && (
                    <>
                      <span className="text-neutral-600">•</span>
                      <span className="capitalize">
                        {job.category.replaceAll("-", " ")}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
              <button
                type="button"
                onClick={() => void handleBookmark()}
                disabled={isSessionPending || isSavingBookmark}
                aria-pressed={isSaved}
                aria-label={isSaved ? "Remove bookmark" : "Save job"}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#16161d] text-neutral-300 transition-colors hover:border-white/20 hover:bg-[#1e1e28] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    isSaved ? "fill-[#5c53fe] text-[#5c53fe]" : ""
                  }`}
                />
              </button>

              <Button
                type="button"
                onClick={() => void handleApply()}
                disabled={hasApplied || isApplying || isSessionPending}
                className="h-10 rounded-lg bg-white px-5 text-xs font-semibold text-[#09090d] transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                {hasApplied
                  ? "Applied"
                  : isApplying
                    ? "Applying..."
                    : "Apply Now"}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#111116] p-4">
            <DollarSign className="h-4 w-4 text-neutral-400" />
            <p className="mt-2.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              Salary Range
            </p>
            <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">
              {salaryText}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111116] p-4">
            <MapPin className="h-4 w-4 text-neutral-400" />
            <p className="mt-2.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              Location
            </p>
            <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">
              {locationText}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111116] p-4">
            <Clock className="h-4 w-4 text-neutral-400" />
            <p className="mt-2.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              Job Type
            </p>
            <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">
              {jobTypeText}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111116] p-4">
            <Briefcase className="h-4 w-4 text-neutral-400" />
            <p className="mt-2.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              Experience
            </p>
            <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">
              {experienceText}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-7 lg:col-span-8">
            <div>
              <h2 className="text-base font-bold text-white sm:text-lg">
                Job Description
              </h2>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-neutral-400">
                {job.description || "No job description provided."}
              </p>
            </div>

            {Array.isArray(job.responsibilities) &&
              job.responsibilities.length > 0 && (
                <div className="mt-7 border-t border-white/[0.07] pt-7">
                  <h2 className="text-base font-bold text-white sm:text-lg">
                    Responsibilities
                  </h2>
                  <ul className="mt-3.5 space-y-2.5 text-sm text-neutral-400">
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            <div className="mt-7 border-t border-white/[0.07] pt-7">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Requirements
              </h2>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {skillTags.length > 0 ? (
                  skillTags.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="inline-flex items-center rounded-md border border-white/[0.08] bg-[#17171f] px-3 py-1.5 text-xs font-medium text-neutral-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-neutral-400">
                    No specific skills listed.
                  </p>
                )}
              </div>

              {Array.isArray(job.qualifications) &&
                job.qualifications.length > 0 && (
                  <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
                    {job.qualifications.map((qual, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400" />
                        <span className="leading-relaxed">{qual}</span>
                      </li>
                    ))}
                  </ul>
                )}
            </div>

            <div className="mt-7 border-t border-white/[0.07] pt-7">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Benefits
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {benefitItems.length > 0 ? (
                  benefitItems.map((benefit, idx) => (
                    <div
                      key={`${benefit}-${idx}`}
                      className="flex items-center gap-3 text-sm font-medium text-neutral-300"
                    >
                      {getBenefitIcon(idx)}
                      <span>{benefit}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-neutral-400">
                    No benefits listed.
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-white/[0.08] bg-[#111116] p-5 sm:p-6 lg:col-span-4">
            <h2 className="text-base font-bold text-white">Company Overview</h2>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-br from-[#162126] via-[#0e1418] to-[#0b0c10] p-5">
              <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-black/40 text-center">
                <Building2 className="h-7 w-7 text-neutral-400" />
                <p className="mt-2 text-xs font-semibold text-neutral-200">
                  {companyName}
                </p>
                {job.category && (
                  <p className="mt-0.5 text-[11px] text-neutral-500 capitalize">
                    {job.category.replaceAll("-", " ")}
                  </p>
                )}
              </div>
            </div>

            <dl className="mt-5 space-y-3.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold tracking-wider text-neutral-500 uppercase">
                  Size
                </dt>
                <dd className="font-semibold text-neutral-200">
                  {job.companySize || "Not provided"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold tracking-wider text-neutral-500 uppercase">
                  Industry
                </dt>
                <dd className="text-right font-semibold text-neutral-200">
                  {job.industry || "Not provided"}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              {companyWebsite ? (
                <Link
                  href={companyWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#17171f] text-xs font-semibold text-neutral-200 transition-colors hover:border-white/20 hover:bg-[#20202b] hover:text-white"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <p className="text-sm text-neutral-400">
                  Company website not provided.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
