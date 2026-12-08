import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { stripe } from "@/lib/stripe"
import { getSession } from "@/lib/core/server"

export async function POST() {
  const userSession = await getSession()

  if (!userSession?.user?.id || !userSession?.user?.email) {
    return NextResponse.json(
      { error: "Unauthorized. Please login first." },
      { status: 401 }
    )
  }

  try {
    const headersList = await headers()
    const origin = headersList.get("origin")

    if (!origin) {
      return NextResponse.json({ error: "Origin not found" }, { status: 400 })
    }

    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price: "price_1UjmLeQsURdU953vjVfi6Hy3",
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: userSession?.user.email,
      metadata: { userId: userSession?.user.id },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
      integration_identifier: "hire_loop_0001",
    })
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
