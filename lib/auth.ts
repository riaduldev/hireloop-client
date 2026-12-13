import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"
import { authRoles } from "@/lib/auth-roles"

const client = new MongoClient(process.env.MONGO_DB_URI as string)
export const db = client.db("hireloopdb")

export const auth = betterAuth({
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
