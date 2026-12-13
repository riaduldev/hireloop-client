import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"
import { authRoles } from "@/lib/auth-roles"

const mongoUri = process.env.MONGO_DB_URI?.trim()

if (!mongoUri) {
  throw new Error(
    "MONGO_DB_URI is not set. Add it to .env locally and to the Vercel project before deploying."
  )
}

/**
 * Keep one MongoDB client per process. Next.js dev reloads modules on every
 * edit and warm serverless instances reuse their process, so creating a client
 * per import leaks connection pools and can leave a closed ("Topology is
 * closed") client behind after a failed connection.
 */
const globalForMongo = globalThis as typeof globalThis & {
  hireloopMongoClient?: MongoClient
}

const client =
  globalForMongo.hireloopMongoClient ??
  new MongoClient(mongoUri, {
    // Fail a cold request in 10s instead of hanging on an unreachable cluster.
    serverSelectionTimeoutMS: 10_000,
  })

globalForMongo.hireloopMongoClient = client

export const db = client.db("hireloopdb")

/**
 * The production alias comes from BETTER_AUTH_URL. Vercel also gives every
 * deployment its own hostname; trusting them keeps preview deployments usable
 * (and avoids "Invalid origin" errors during sign in / sign up).
 */
const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
  ...(process.env.TRUSTED_ORIGINS?.split(",") ?? []),
]
  .map((origin) => origin?.trim().replace(/\/+$/, ""))
  .filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL?.trim(),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    admin({
      defaultRole: "seeker",
      adminRoles: ["admin"],
      roles: authRoles,
    }),
  ],
  database: mongodbAdapter(db, {
    client,
  }),
})
