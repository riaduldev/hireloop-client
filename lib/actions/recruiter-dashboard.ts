"use server"

import { getSession } from "@/lib/core/server"
import { getApplications } from "@/lib/api/applications"
import { getJobs } from "@/lib/api/jobs"
import { getUserById } from "@/lib/api/users"
import { formatDate } from "@/lib/format"
import { toJobList } from "@/lib/job-utils"
import type { ApplicationData, ApplicationStatus, Job } from "@/types/jobs"

export type RecruiterMetric = {
  totalJobs: number
  totalApplicants: number
  activeJobs: number
  closedJobs: number
}

export type RecentApplication = {
  id: string
  applicantName: string
  applicantEmail: string
  applicantImage?: string
  role: string
  appliedAtLabel: string
  workMode: string
  status: ApplicationStatus
}

export type RecruiterDashboardData = {
  recruiterName: string
  metrics: RecruiterMetric
  recentApplications: RecentApplication[]
  /** True when at least one dashboard source failed to load. */
  hasError: boolean
}

const RECENT_APPLICATIONS_LIMIT = 5
const CLOSED_JOB_STATUSES = ["expired", "closed"]

const STATUS_ALIASES: Record<string, ApplicationStatus> = {
  applied: "Applied",
  pending: "Applied",
  review: "Review",
  reviewed: "Review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  interviewing: "Interview",
  offered: "Offered",
  accepted: "Offered",
  rejected: "Rejected",
}

const isClosedJob = (job: Job) =>
  CLOSED_JOB_STATUSES.includes(String(job.status ?? "").toLowerCase())

const getJobId = (job: Job, index: number) => String(job._id ?? job.id ?? index)

const getApplicantId = (application: ApplicationData) =>
  String(application.applicantId ?? application.userId ?? "")

const normalizeStatus = (status?: string): ApplicationStatus =>
  STATUS_ALIASES[String(status ?? "").toLowerCase()] ?? "Applied"

const toTimestamp = (value?: string) => {
  const time = new Date(value ?? "").getTime()
  return Number.isNaN(time) ? 0 : time
}

const emptyDashboard = (recruiterName: string): RecruiterDashboardData => ({
  recruiterName,
  metrics: {
    totalJobs: 0,
    totalApplicants: 0,
    activeJobs: 0,
    closedJobs: 0,
  },
  recentApplications: [],
  hasError: false,
})

/**
 * Loads everything the recruiter dashboard needs in one place:
 * job counts, applicant totals, and the latest applications with
 * applicant profiles resolved for the table.
 */
export const getRecruiterDashboard =
  async (): Promise<RecruiterDashboardData> => {
    const session = await getSession()
    const recruiterId = session?.user?.id ?? ""
    const recruiterName = session?.user?.name?.trim() || "there"

    if (!recruiterId) return emptyDashboard(recruiterName)

    const [jobsResult, applicationsResult] = await Promise.allSettled([
      getJobs(`recruiterId=${encodeURIComponent(recruiterId)}`),
      getApplications(),
    ])

    const jobs =
      jobsResult.status === "fulfilled" ? toJobList(jobsResult.value) : []

    const applications =
      applicationsResult.status === "fulfilled" &&
      Array.isArray(applicationsResult.value)
        ? applicationsResult.value
        : []

    // The API already scopes applications to the recruiter; filter once more
    // so a stale or unscoped response can never leak another recruiter's data.
    const jobIds = new Set(jobs.map(getJobId))
    const scopedApplications =
      jobIds.size > 0
        ? applications.filter((application) =>
            jobIds.has(String(application.jobId))
          )
        : applications

    const jobById = new Map(jobs.map((job) => [getJobId(job, 0), job]))

    const latestApplications = [...scopedApplications]
      .sort(
        (left, right) =>
          toTimestamp(right.appliedAt) - toTimestamp(left.appliedAt)
      )
      .slice(0, RECENT_APPLICATIONS_LIMIT)

    const profiles = await Promise.all(
      [...new Set(latestApplications.map(getApplicantId))].map(
        async (applicantId) => {
          if (!applicantId) return { applicantId, profile: null }

          try {
            return { applicantId, profile: await getUserById(applicantId) }
          } catch {
            return { applicantId, profile: null }
          }
        }
      )
    )

    const profileById = new Map(
      profiles.map(({ applicantId, profile }) => [applicantId, profile])
    )

    const recentApplications = latestApplications.map(
      (application, index): RecentApplication => {
        const applicantId = getApplicantId(application)
        const profile = profileById.get(applicantId)
        const job = jobById.get(String(application.jobId))

        return {
          id: String(application._id ?? `${application.jobId}-${index}`),
          applicantName:
            profile?.name?.trim() ||
            profile?.email?.split("@")[0] ||
            "Unknown applicant",
          applicantEmail: profile?.email ?? "",
          applicantImage: profile?.image,
          role: application.jobTitle || job?.title || "—",
          appliedAtLabel: formatDate(application.appliedAt),
          workMode:
            application.workMode ||
            (job?.remoteAllowed ? "Remote" : "On-site") ||
            "—",
          status: normalizeStatus(application.status),
        }
      }
    )

    const closedJobs = jobs.filter(isClosedJob).length
    const hasError =
      jobsResult.status === "rejected" ||
      applicationsResult.status === "rejected"

    return {
      recruiterName,
      metrics: {
        totalJobs: jobs.length,
        totalApplicants: scopedApplications.length,
        activeJobs: jobs.length - closedJobs,
        closedJobs,
      },
      recentApplications,
      hasError,
    }
  }
