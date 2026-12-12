"use server"

import type { ApplicationData, ApplicationStatus } from "@/types/jobs"
import { authFetch, protectedMutation } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const getApplications = async (
  query = ""
): Promise<ApplicationData[]> => {
  const api = query
    ? `${BASE_URL}/applications?${query}`
    : `${BASE_URL}/applications`

  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error("Failed to fetch applications")
  }

  return res.json()
}

export const getApplicationsByJob = async (
  jobId: string
): Promise<ApplicationData[]> => {
  return getApplications(`jobId=${encodeURIComponent(jobId)}`)
}

export async function getApplicationsCount(
  query?: string
): Promise<{ count: number }> {
  const applications = await getApplications(query)

  if (query) {
    const params = new URLSearchParams(query)
    const applicantId = params.get("applicantId")
    const jobId = params.get("jobId")

    const filtered = applications.filter((app) => {
      const matchApplicant = applicantId
        ? String(app.applicantId ?? app.userId ?? "") === applicantId
        : true
      const matchJob = jobId ? String(app.jobId ?? "") === jobId : true
      return matchApplicant && matchJob
    })

    return { count: filtered.length }
  }

  return { count: applications.length }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
) {
  const api = `${BASE_URL}/applications/${encodeURIComponent(applicationId)}`

  const res = await protectedMutation(api, "PATCH", { status })

  if (!res.ok) {
    throw new Error("Failed to update application status")
  }

  return res.json()
}

export async function applyToJob(data: ApplicationData) {
  const api = `${BASE_URL}/applications`

  const res = await protectedMutation(api, "POST", data)

  if (!res.ok) {
    throw new Error("Failed to submit job application")
  }

  return res.json()
}
