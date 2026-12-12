"use server"

import { protectedMutation } from "../core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/** Verify a completed Stripe checkout for the signed-in user. */
export const checkoutVerify = async (sessionId: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/payments/checkout-verify`,
    "POST",
    { sessionId }
  )

  const result = await res.json().catch(() => null)

  if (!res.ok || !result?.success) {
    throw new Error(result?.message || "Payment verification failed")
  }

  return result
}
