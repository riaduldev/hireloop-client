import { AdminStats, PaymentRecord } from "@/types/admin"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

const fetchJson = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${BASE_URL}${path}`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error(`Failed to fetch ${path}`)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : ({} as T)
}

export const getAdminStats = () => fetchJson<AdminStats>("/admin/stats")

export const getPayments = async (): Promise<PaymentRecord[]> => {
  const data = await fetchJson<PaymentRecord[] | { data: PaymentRecord[] }>(
    "/payments"
  )

  return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
}
