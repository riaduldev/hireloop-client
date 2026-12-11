import "server-only"

import { headers } from "next/headers"
import { auth } from "../auth"

export const getUsers = async () => {
  const { users, total } = await auth.api.listUsers({
    query: {
      limit: 100,
      offset: 0,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    headers: await headers(),
  })

  return { users, total }
}