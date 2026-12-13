"use server"

import { API_BASE_URL } from "@/lib/api-config"

import { protectedMutation } from "../core/server"

export const updateUserRole = async (
  userId: string,
  role: "seeker" | "recruiter" | "admin"
) => {
  const api = `${API_BASE_URL}/users/${encodeURIComponent(userId)}/role`
  const res = await protectedMutation(api, "PATCH", { role })

  return res.json()
}
