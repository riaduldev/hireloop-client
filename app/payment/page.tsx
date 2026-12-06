"use client"

import React, { useState } from "react"
import {
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type BillingCycle = "monthly" | "yearly"

const PLANS: Record<
  BillingCycle,
  { label: string; price: number; period: string; note?: string }
> = {
  monthly: { label: "Monthly", price: 29, period: "/ month" },
  yearly: {
    label: "Yearly",
    price: 290,
    period: "/ year",
    note: "Save $58 per year",
  },
}

const PLAN_FEATURES = [
  "Unlimited job applications",
  "Advanced job search filters",
  "Priority application review",
  "Job alert notifications",
  "Dedicated support",
]

const PaymentPage = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly")
  const [email, setEmail] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const plan = PLANS[billingCycle]
  const tax = Math.round(plan.price * 0.1 * 100) / 100
  const total = Math.round((plan.price + tax) * 100) / 100

  const handlePay = async () => {
    if (!email.trim()) {
      toast("Please enter your email address")
      return
    }

    // Stub: Stripe Checkout will be integrated here later.
    setIsProcessing(true)
    try {
      // TODO: Replace with Stripe checkout session creation + redirect
      // const session = await createCheckoutSession({
      //   plan: billingCycle,
      //   email,
      // })
      // window.location.href = session.url
      toast("Redirecting to Stripe checkout...")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#08080c] text-white">
      {/* Top Bar */}
      <header className="flex h-14 w-full items-center justify-between gap-3 border-b border-white/[0.07] px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#8b85ff]" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight">HireLoop</span>
        </div>

        <span className="flex items-center gap-1.5 text-[11px] text-neutral-500">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Secure Checkout
        </span>
      </header>

      {/* Main Content */}
      <main className="w-full flex-1 px-3.5 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Complete your payment
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Review your order and enter your details to continue to checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            {/* Left: Order Summary */}
            <section className="rounded-xl border border-white/[0.08] bg-[#111117] p-4 sm:p-6">
              <h2 className="text-sm font-semibold sm:text-base">
                Order Summary
              </h2>

              {/* Billing Cycle Toggle */}
              <div
                className="mt-4 flex w-full rounded-lg border border-white/[0.08] bg-[#08080c] p-1"
                role="group"
                aria-label="Billing cycle"
              >
                {(Object.keys(PLANS) as BillingCycle[]).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    aria-pressed={billingCycle === cycle}
                    className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      billingCycle === cycle
                        ? "bg-[#8b85ff] text-white"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {PLANS[cycle].label}
                    {PLANS[cycle].note ? (
                      <span className="ml-1.5 hidden text-[10px] opacity-80 sm:inline">
                        ({PLANS[cycle].note})
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              {/* Plan */}
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles
                      className="h-4 w-4 text-[#8b85ff]"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-semibold">Pro Plan</h3>
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">
                    Full access for serious job seekers.
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold tracking-tight">
                    ${plan.price}
                  </p>
                  <p className="text-xs text-neutral-400">{plan.period}</p>
                </div>
              </div>

              {/* Features */}
              <ul className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-5">
                {PLAN_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 text-sm text-neutral-200"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#8b85ff]/15">
                      <Check
                        className="h-3 w-3 text-[#8b85ff]"
                        aria-hidden="true"
                      />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <dl className="mt-5 space-y-3 border-t border-white/[0.07] pt-5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-neutral-400">
                    Pro Plan ({plan.label.toLowerCase()})
                  </dt>
                  <dd className="font-medium text-neutral-200">
                    ${plan.price.toFixed(2)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-neutral-400">Tax (10%)</dt>
                  <dd className="font-medium text-neutral-200">
                    ${tax.toFixed(2)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-medium text-white">Total due</dt>
                  <dd className="text-base font-bold text-white">
                    ${total.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Right: Payment Details */}
            <section className="rounded-xl border border-white/[0.08] bg-[#111117] p-4 sm:p-6">
              <h2 className="text-sm font-semibold sm:text-base">
                Payment Details
              </h2>

              {/* Email */}
              <div className="mt-4">
                <label
                  htmlFor="billing-email"
                  className="text-xs font-medium text-neutral-400"
                >
                  Email for receipt
                </label>
                <div className="relative mt-2">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500"
                    aria-hidden="true"
                  />
                  <Input
                    id="billing-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-lg border-white/[0.08] bg-[#08080c] pl-9 text-sm text-white placeholder:text-neutral-500 focus-visible:border-[#8b85ff]/60 focus-visible:ring-0"
                  />
                </div>
              </div>

              {/* Payment Method (placeholder for Stripe) */}
              <div className="mt-4">
                <p className="text-xs font-medium text-neutral-400">
                  Payment method
                </p>
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-dashed border-white/[0.12] bg-[#08080c] px-3.5 py-3">
                  <CreditCard
                    className="h-4 w-4 shrink-0 text-neutral-500"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-neutral-300">
                      Card details collected at checkout
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Visa · Mastercard · Amex — Powered by Stripe
                    </p>
                  </div>
                  <Lock
                    className="h-3.5 w-3.5 shrink-0 text-neutral-500"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Pay Button */}
              <Button
                type="button"
                onClick={handlePay}
                disabled={isProcessing}
                className="mt-5 w-full rounded-lg bg-[#8b85ff] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7b75ff] disabled:opacity-60"
              >
                {isProcessing ? "Processing..." : `Pay $${total.toFixed(2)}`}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Secure payment — your card info is never stored on our servers.
              </p>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel anytime. Billing renews automatically.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

export default PaymentPage
