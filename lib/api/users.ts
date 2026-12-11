const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export type PublicUserProfile = {
  _id?: string
  name?: string
  email?: string
  role?: string
  premium?: boolean
  createdAt?: string
  image?: string
}

export const getUsers = async (): Promise<PublicUserProfile[]> => {
  const res = await fetch(`${BASE_URL}/users`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error("Failed to fetch users")
  }

  const data = await res.json()
  return Array.isArray(data) ? data : []
}

export const getUserById = async (
  userId: string
): Promise<PublicUserProfile> => {
  const res = await fetch(`${BASE_URL}/users/${userId}`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error("Failed to fetch user profile")
  }

  const text = await res.text()

  // The API returns an empty body when the user is not found
  if (!text) {
    return {}
  }

  return JSON.parse(text)
}

export const getUserPremiumById = async (
  userId: string
): Promise<{ premium?: boolean }> => {
  const res = await fetch(`${BASE_URL}/users/${userId}/premium`)

  if (!res.ok) {
    throw new Error("Failed to fetch premium status")
  }

  const text = await res.text()

  // The API returns an empty body when the user is not found
  if (!text) {
    return {}
  }

  return JSON.parse(text)
}
