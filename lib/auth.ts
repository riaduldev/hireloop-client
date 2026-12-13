import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"
import { authRoles } from "@/lib/auth-roles"
import { db, mongoClient } from "@/lib/mongo"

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
    client: mongoClient,
  }),
})
