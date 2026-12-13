"use server"

import { API_BASE_URL } from "@/lib/api-config"

import { protectedMutation } from "../core/server"

/** Verify a completed Stripe checkout for the signed-in user. */
export const checkoutVerify = async (sessionId: string) => {
  const res = await protectedMutation(
    `${API_BASE_URL}/payments/checkout-verify`,
    "POST",
    { sessionId }
  )

  const result = await res.json().catch(() => null)

  if (!res.ok || !result?.success) {
    throw new Error(result?.message || "Payment verification failed")
  }

  return result
}
