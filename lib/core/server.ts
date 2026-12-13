'use server'
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { ensureMongoConnection } from "@/lib/mongo"

/** Server-only auth helpers. Never import this module from a Client Component. */

export const getSession = async () => {
  await ensureMongoConnection()

  return auth.api.getSession({
    headers: await headers(),
  })
}

export const getToken = async () => {
  const session = await getSession()

  if (!session?.session?.token) {
    redirect("/unauthorized")
  }

  return session.session.token
}

/** GET a protected API endpoint with the signed-in user's session token. */
export const authFetch = async (api: string, init?: RequestInit) => {
  const token = await getToken()

  const res = await fetch(api, {
    ...init,
    cache: "no-store",
    headers: {
      ...init?.headers,
      authorization: `Bearer ${token}`,
    },
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }

  return res
}

/** Send a JSON mutation to a protected API endpoint. */
export const protectedMutation = async (
  api: string,
  method: string,
  data?: unknown
) => {
  const token = await getToken()

  const res = await fetch(api, {
    method,
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: data === undefined ? null : JSON.stringify(data),
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }

  return res
}

export const requireRole = async (role: string) => {
  const session = await getSession()

  if (!session || session.user.role !== role) {
    redirect("/unauthorized")
  }

  return session
}
