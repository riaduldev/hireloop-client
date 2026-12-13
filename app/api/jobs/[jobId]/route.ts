import { NextResponse } from "next/server"

import { API_BASE_URL } from "@/lib/api-config"
import { auth } from "@/lib/auth"
import { ensureMongoConnection } from "@/lib/mongo"
import { ensureSavedJobsIndex, savedJobsCollection } from "@/lib/saved-jobs"
import type { Job } from "@/types/jobs"

type RouteContext = {
  params: Promise<{ jobId: string }>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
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

async function getSignedInUserId(request: Request) {
  await ensureMongoConnection()

  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user.id
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const userId = await getSignedInUserId(request)
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }

    const { jobId } = await params
    if (!jobId) {
      return NextResponse.json({ error: "Job ID required" }, { status: 400 })
    }

    const response = await fetch(
      `${API_BASE_URL}/jobs/${encodeURIComponent(jobId)}`,
      { cache: "no-store" }
    )
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            response.status === 404 ? "Job not found" : "Could not load job",
        },
        { status: response.status === 404 ? 404 : 502 }
      )
    }

    const payload: unknown = await response.json()
    const jobData =
      isRecord(payload) && "data" in payload ? payload.data : payload
    if (!isJob(jobData)) {
      return NextResponse.json(
        { error: "Job service returned invalid job data" },
        { status: 502 }
      )
    }

    await ensureSavedJobsIndex()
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

    return NextResponse.json({ saved: true })
  } catch (error) {
    console.error("Failed to save job:", error)
    return NextResponse.json({ error: "Failed to save job" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const userId = await getSignedInUserId(request)
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }

    const { jobId } = await params
    if (!jobId) {
      return NextResponse.json({ error: "Job ID required" }, { status: 400 })
    }

    await ensureSavedJobsIndex()
    await savedJobsCollection.deleteOne({ userId, jobId })

    return NextResponse.json({ saved: false })
  } catch (error) {
    console.error("Failed to remove saved job:", error)
    return NextResponse.json(
      { error: "Failed to remove saved job" },
      { status: 500 }
    )
  }
}
