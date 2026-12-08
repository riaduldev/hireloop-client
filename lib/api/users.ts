const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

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
