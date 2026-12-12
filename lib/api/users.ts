"use server"

import type { PublicUserProfile } from "@/types/admin"

import { authFetch } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/** Admin-only: list every user */
export const getUsers = async (): Promise<PublicUserProfile[]> => {
  const res = await authFetch(`${BASE_URL}/users`)

  if (!res.ok) {
    throw new Error("Failed to fetch users")
  }

  const data = await res.json()

  return Array.isArray(data) ? data : []
}

export const getUserById = async (
  userId: string
): Promise<PublicUserProfile> => {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    cache: "no-store",
  })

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
  const res = await fetch(`${BASE_URL}/users/${userId}/premium`, {
    cache: "no-store",
  })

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
