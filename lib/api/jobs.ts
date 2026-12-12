"use server"

import type { Job } from "@/types/jobs"

import { protectedMutation } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const getJobs = async (query = "") => {
  const res = await fetch(`${BASE_URL}/jobs?${query}`, { cache: "no-store" })
  return res.json()
}

export const deleteJob = async (id: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/jobs/${encodeURIComponent(id)}`,
    "DELETE"
  )

  const result = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(
      result?.message || `Delete failed with status ${res.status}`
    )
  }

  return result
}

export const getJobById = async (id: string) => {
  const res = await fetch(`${BASE_URL}/jobs/${encodeURIComponent(id)}`, {
    cache: "no-store",
  })

  const result = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(result?.message || "Failed to get job details")
  }

  return result
}

export const updateJob = async (jobId: string, jobData: Job) => {
  const res = await protectedMutation(
    `${BASE_URL}/jobs/${encodeURIComponent(jobId)}`,
    "PATCH",
    jobData
  )

  if (!res.ok) {
    throw new Error("Failed to update job")
  }

  return res.json()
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
