"use server"

import { headers } from "next/headers"

import type { Job } from "@/types/jobs"
import { API_BASE_URL } from "@/lib/api-config"
import { auth } from "@/lib/auth"
import { ensureMongoConnection } from "@/lib/mongo"
import { ensureSavedJobsIndex, savedJobsCollection } from "@/lib/saved-jobs"
import { protectedMutation } from "../core/server"

const JOBS_API_BASE_URL = API_BASE_URL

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

/** Resolve the signed-in user id from the request cookies. */
async function getSignedInUserId() {
  await ensureMongoConnection()

  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user?.id
}

export const createJob = async (data: Job) => {
  const api = `${JOBS_API_BASE_URL}/jobs`

  const res = await protectedMutation(api, "POST", data)
  const result: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    const message = getErrorMessage(result, "Failed to create job")

    if (res.status === 402) {
      return { error: message, status: res.status }
    }

    throw new Error(message)
  }

  return result
}

/** Save or remove a job from the signed-in user's saved list. */
export const setJobSaved = async (jobId: string, saved: boolean) => {
  const userId = await getSignedInUserId()

  if (!userId) {
    throw new Error("You must be signed in to save jobs.")
  }

  if (!jobId) {
    throw new Error("A job id is required.")
  }

  await ensureSavedJobsIndex()

  if (!saved) {
    await savedJobsCollection.deleteOne({ userId, jobId })
    return { saved: false }
  }

  const response = await fetch(
    `${JOBS_API_BASE_URL}/jobs/${encodeURIComponent(jobId)}`,
    { cache: "no-store" }
  )

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, "Failed to load the job"))
  }

  const jobData =
    isRecord(payload) && "data" in payload ? payload.data : payload

  if (!isJob(jobData)) {
    throw new Error("Job service returned invalid job data")
  }

  await savedJobsCollection.updateOne(
    { userId, jobId },
    {
      $setOnInsert: {
        userId,
        jobId,
        job: jobData,
        createdAt: new Date(),
      },
    },
    { upsert: true }
  )

  return { saved: true }
}

/** All jobs saved by the signed-in user, newest first. */
export const getSavedJobs = async (): Promise<Job[]> => {
  const userId = await getSignedInUserId()

  if (!userId) return []

  await ensureSavedJobsIndex()

  const records = await savedJobsCollection
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray()

  return records.map((record) => record.job)
}
