"use server"

import { API_BASE_URL } from "@/lib/api-config"
import { authFetch } from "@/lib/core/server"

export async function getCompanyProfile(recruiterId: string) {
  const res = await authFetch(`${API_BASE_URL}/companies/${recruiterId}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    // If company profile doesn't exist yet, return null-like object
    if (res.status === 404) return null
    throw new Error(err.message || "Failed to fetch company profile")
  }
  return res.json()
}

export async function upsertCompanyProfile(payload: {
  recruiterId: string
  name: string
  industry?: string
  size?: string
  type?: string
  foundedYear?: string
  website?: string
  about?: string
  email?: string
  phone?: string
  country?: string
  city?: string
  address?: string
  socials?: {
    linkedin?: string
    facebook?: string
    twitter?: string
    github?: string
  }
  benefits?: string[]
}) {
  const res = await authFetch(`${API_BASE_URL}/companies`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message || "Failed to save company profile")
  }
  return res.json()
}
