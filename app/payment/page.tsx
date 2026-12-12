"use client"

import { Suspense, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, CreditCard, Lock } from "lucide-react"
import { toast } from "sonner"

const pricingPlans = {
  starter: {
    name: "Starter",
    priceMonthly: 0,
    priceYearly: 0,
  },
  growth: {
    name: "Growth",
    priceMonthly: 17,
    priceYearly: 153,
  },
  premium: {
    name: "Premium",
    priceMonthly: 29.99,
    priceYearly: 269.99,
  },
}
const PaymentContent = () => {
  const router = useRouter()
  const searchParams = useSearchParams()

  const planParam = searchParams.get("plan")
  const billingParam = searchParams.get("billing")

  const billingCycle = billingParam === "yearly" ? "yearly" : "monthly"

  const planKey =
    planParam === "starter" || planParam === "growth" || planParam === "premium"
      ? planParam
      : "starter"

  const selectedPlan = pricingPlans[planKey]

  const amount =
    billingCycle === "yearly"
      ? selectedPlan.priceYearly
      : selectedPlan.priceMonthly

  // Check whether the user canceled the payment
  const canceled = searchParams.get("canceled")

  useEffect(() => {
    if (canceled === "true") {
      toast.info("Order canceled. You can try again whenever you're ready.")
    }
  }, [canceled])

  // Handle Stripe Checkout
  //   const handleStripeCheckout = async () => {
  //     setIsLoading(true)

  //     try {
  //       const response = await fetch("/api/checkout", {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           plan: "pro",
  //           amount: amount,
  //         }),
  //       })

  //       const data = await response.json()

  //       if (!response.ok || !data?.url) {
  //         throw new Error(data?.error || "Could not start Stripe checkout")
  //       }

  //       // Redirect user to Stripe Checkout
  //       window.location.href = data.url
  //     } catch (error) {
  //       console.error("Stripe checkout error:", error)

  //       toast.error(
  //         error instanceof Error ? error.message : "Payment initialization failed"
  //       )

  //       setIsLoading(false)
  //     }
  //   }

  return (
    <div className="min-h-screen w-full bg-[#070b14] text-white">
      <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        {/* Back Button and Brand */}
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-3 text-base font-medium text-neutral-200 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 text-neutral-400" />

          <span>Hireloop</span>
        </button>

        {/* Checkout Layout */}
        <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
          {/* Order Summary */}
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
              ORDER SUMMARY
            </p>

            <div className="mt-6 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-lg font-bold text-white">
                  Hireloop {selectedPlan.name} Plan
                </h1>

                <p className="mt-1.5 text-sm text-neutral-400">
                  {billingCycle === "yearly"
                    ? "Yearly billing"
                    : "Monthly billing"}
                </p>
              </div>

              <span className="text-lg font-bold text-white">
                ${amount.toFixed(2)}
              </span>
            </div>

            <div className="my-7 border-t border-white/10" />

            {/* Total Amount */}
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-white">Total</span>

              <span className="text-lg font-bold text-white">
                ${amount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h2 className="text-sm font-semibold text-white">Payment method</h2>

            {/* Card Information */}
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0d1320]">
              <div className="flex items-center gap-2.5 border-b border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white">
                <CreditCard className="h-4 w-4 text-neutral-300" />

                <span>Card</span>
              </div>

              <div className="px-4 py-5 text-sm leading-relaxed text-neutral-400">
                You&apos;ll be redirected to Stripe&apos;s secure checkout to
                complete your payment. Card details are never stored on
                Hireloop.
              </div>
            </div>

            {/* Payment Button */}
            <form action="/api/checkout_sessions" method="POST">
              <input type="hidden" name="plan" value={planKey} />

              <input
                type="hidden"
                name="billing"
                value={billingCycle === "yearly" ? "yearly" : "monthly"}
              />

              <button
                type="submit"
                disabled={amount === 0}
                className="mt-6 h-12 w-full rounded-xl bg-[#27d3f3] text-sm font-bold text-white shadow-lg shadow-[#27d3f3]/15 transition hover:bg-[#1ec4e3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {amount === 0 ? "Free Plan" : "Checkout"} ${amount.toFixed(2)}
              </button>
            </form>

            {/* Stripe Information */}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <Lock className="h-3 w-3" />

              <span>Powered by Stripe</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const PaymentPage = () => (
  <Suspense fallback={<div className="min-h-screen w-full bg-[#070b14]" />}>
    <PaymentContent />
  </Suspense>
)

export default PaymentPage
