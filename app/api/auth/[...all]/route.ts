import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth" // path to your auth file
import { ensureMongoConnection } from "@/lib/mongo"

const handlers = toNextJsHandler(auth)

/**
 * Reconnect before better-auth touches MongoDB. A failed cold-start connection
 * otherwise leaves the driver's topology closed for the life of the instance.
 */
export async function GET(request: Request) {
  await ensureMongoConnection()
  return handlers.GET(request)
}

export async function POST(request: Request) {
  await ensureMongoConnection()
  return handlers.POST(request)
}
