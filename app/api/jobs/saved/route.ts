import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { ensureMongoConnection } from "@/lib/mongo"
import { ensureSavedJobsIndex, savedJobsCollection } from "@/lib/saved-jobs"

export async function GET(request: Request) {
  try {
    await ensureMongoConnection()

    const session = await auth.api.getSession({ headers: request.headers })
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }

    await ensureSavedJobsIndex()
    const savedJobs = await savedJobsCollection
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json(savedJobs.map(({ job }) => job))
  } catch (error) {
    console.error("Failed to load saved jobs:", error)
    return NextResponse.json(
      { error: "Failed to load saved jobs" },
      { status: 500 }
    )
  }
}
