import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "../auth"

/** Admin-only: list every user via the better-auth admin plugin. */
export const getUsers = async () => {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session?.user || session.user.role !== "admin") {
    redirect("/unauthorized")
  }

  const { users, total } = await auth.api.listUsers({
    query: {
      limit: 100,
      offset: 0,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    headers: requestHeaders,
  })

  return { users, total }
}
