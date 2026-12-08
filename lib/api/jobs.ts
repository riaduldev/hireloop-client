import { Job } from "@/types/jobs"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const getJobs = async (query = "") => {
  const res = await fetch(`${BASE_URL}/jobs?${query}`)
  return res.json()
}

// export const getJobById = async (jobId: string): Promise<JobRow> => {
//   const res = await fetch(`${BASE_URL}/jobs/${jobId}`)

//   if (!res.ok) {
//     throw new Error("Failed to fetch job details")
//   }

//   return res.json()
// }

export const deleteJob = async (id: string) => {
  const res = await fetch(`${BASE_URL}/jobs/${id}`, {
    method: "DELETE",
  })

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || `Delete failed with status ${res.status}`)
  }

  return result
}

export const getJobById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/jobs/${id}`)

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || "Failed to get job details")
  }

  return result
}

export const updateJob = async (jobId: string, jobData: Job) => {
  const response = await fetch(`${BASE_URL}/jobs/${jobId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(jobData),
  })

  if (!response.ok) {
    throw new Error("Failed to update job")
  }

  return response.json()
}

export async function getJobsCount(userId: string): Promise<{ count: number }> {
  const res = await fetch(
    `${BASE_URL}/jobs?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store" }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch job count")
  }

  const data = await res.json()

  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.jobs)
        ? data.jobs
        : []

  return { count: list.length }
}
