const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const checkoutVerify = async (sessionId: string) => {
  try {
    const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
    })

    if (!response.ok) {
      throw new Error("Payment verification failed")
    }

    const result = await response.json()

    return result
  } catch (error) {
    console.error("Checkout verification error:", error)
    throw error
  }
}
