import type { Job } from "@/types/jobs"

const BASE_URL = "/api"
const JOBS_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function getErrorMessage(value: unknown, fallback: string) {
  if (!isRecord(value)) return fallback
  if (typeof value.error === "string") return value.error
  if (typeof value.message === "string") return value.message
  return fallback
}

function isJob(value: unknown): value is Job {
  if (!isRecord(value) || !isRecord(value.salary)) return false

  return (
    ((typeof value._id === "string" && value._id.length > 0) ||
      (typeof value.id === "string" && value.id.length > 0) ||
      typeof value.id === "number") &&
    typeof value.title === "string" &&
    typeof value.companyName === "string" &&
    typeof value.category === "string" &&
    typeof value.jobType === "string" &&
    typeof value.remoteAllowed === "boolean" &&
    typeof value.location === "string" &&
    (typeof value.salary.min === "number" || value.salary.min === null) &&
    (typeof value.salary.max === "number" || value.salary.max === null) &&
    typeof value.salary.frequency === "string"
  )
}

export const createJob = async (data: Job) => {
  const res = await fetch(`${JOBS_API_BASE_URL}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  const result: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(
      getErrorMessage(result, `Failed to create job (${res.status})`)
    )
  }

  if (!isRecord(result) || !result.insertedId) {
    throw new Error("Jobs API did not confirm that the job was created")
  }

  return result
}

export const setJobSaved = async (jobId: string, saved: boolean) => {
  const res = await fetch(`${BASE_URL}/jobs/${encodeURIComponent(jobId)}`, {
    method: saved ? "PUT" : "DELETE",
  })

  const result: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(getErrorMessage(result, "Failed to update saved job"))
  }

  if (!isRecord(result) || typeof result.saved !== "boolean") {
    throw new Error("Saved job response was invalid")
  }

  return { saved: result.saved }
}

export const getSavedJobs = async (): Promise<Job[]> => {
  const res = await fetch(`${BASE_URL}/jobs/saved`, { cache: "no-store" })
  const result: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(getErrorMessage(result, "Failed to load saved jobs"))
  }

  if (!Array.isArray(result) || !result.every(isJob)) {
    throw new Error("Saved jobs response was invalid")
  }

  return result
}
