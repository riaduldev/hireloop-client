import { ApplicationData, ApplicationStatus } from "@/types/jobs"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const getApplications = async (
  query = ""
): Promise<ApplicationData[]> => {
  const url = query
    ? `${BASE_URL}/applications?${query}`
    : `${BASE_URL}/applications`

  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) {
    throw new Error("Failed to fetch applications")
  }

  const data = await res.json()

  return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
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
  const res = await fetch(
    `${BASE_URL}/applications/${encodeURIComponent(applicationId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  )

  if (!res.ok) {
    throw new Error("Failed to update application status")
  }

  return res.json()
}

export async function applyToJob(data: ApplicationData) {
  const res = await fetch(`${BASE_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error("Failed to submit job application")
  }

  return res.json()
}
