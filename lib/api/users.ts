"use server"

import { API_BASE_URL } from "@/lib/api-config"
import type { PublicUserProfile } from "@/types/admin"

import { authFetch } from "../core/server"

/** Admin-only: list every user */
export const getUsers = async (): Promise<PublicUserProfile[]> => {
  const res = await authFetch(`${API_BASE_URL}/users`)

  if (!res.ok) {
    throw new Error("Failed to fetch users")
  }

  const data = await res.json()

  return Array.isArray(data) ? data : []
}

export const getUserById = async (
  userId: string
): Promise<PublicUserProfile> => {
  const res = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}`,
    { cache: "no-store" }
  )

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
  const res = await fetch(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}/premium`,
    { cache: "no-store" }
  )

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
