"use server"

import { API_BASE_URL } from "@/lib/api-config"
import type { AdminStats, PaymentRecord } from "@/types/admin"

import { authFetch } from "../core/server"

const fetchJson = async <T>(path: string): Promise<T> => {
  const res = await authFetch(`${API_BASE_URL}${path}`)

  if (!res.ok) {
    throw new Error(`Failed to fetch ${path}`)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : ({} as T)
}

export const getAdminStats = async () => fetchJson<AdminStats>("/admin/stats")

export const getPayments = async (): Promise<PaymentRecord[]> => {
  const data = await fetchJson<PaymentRecord[] | { data: PaymentRecord[] }>(
    "/payments"
  )

  return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
}
