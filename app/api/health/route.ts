import { NextResponse } from "next/server"

import { API_BASE_URL } from "@/lib/api-config"
import { db, ensureMongoConnection } from "@/lib/mongo"

// Never prerender this at build time: it must check the live deployment.
export const dynamic = "force-dynamic"

/** Deployment smoke test: can this instance reach MongoDB? */
export async function GET() {
  const checks = {
    apiBaseUrl: API_BASE_URL,
    mongodb: "unknown",
  }

  try {
    await ensureMongoConnection()
    await db.command({ ping: 1 })
    checks.mongodb = "ok"
  } catch (error) {
    console.error("Health check failed:", error)
    return NextResponse.json(
      { status: "error", checks: { ...checks, mongodb: "error" } },
      { status: 503 }
    )
  }

  return NextResponse.json({ status: "ok", checks })
}
