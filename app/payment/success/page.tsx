import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Check,
  CreditCard,
  Home,
  Receipt,
  ShieldCheck,
} from "lucide-react"

import { CopyButton } from "@/components/copy-button"
import { checkoutVerify } from "@/lib/actions/payments"
import { stripe } from "@/lib/stripe"

type SuccessPageProps = {
  searchParams: Promise<{
    session_id?: string | string[]
  }>
}

const formatAmount = (
  amount: number | null | undefined,
  currency: string | null | undefined
) => {
  if (amount === null || amount === undefined) return "—"
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency ?? "usd").toUpperCase(),
    }).format(amount / 100)
  } catch {
    return `${(amount / 100).toFixed(2)} ${(currency ?? "usd").toUpperCase()}`
  }
}

const formatDate = (unixSeconds: number) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(unixSeconds * 1000))

export default async function Success({ searchParams }: SuccessPageProps) {
  const { session_id } = await searchParams

  const sessionId = Array.isArray(session_id) ? session_id[0] : session_id

  if (!sessionId) {
    throw new Error("Please provide a valid session_id")
  }

  const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent"],
  })

  if (
    checkoutSession.status !== "complete" ||
    checkoutSession.payment_status !== "paid"
  ) {
    return redirect("/")
  }

  const result = await checkoutVerify(sessionId)

  if (!result) {
    throw new Error("Payment verification failed")
  }

  // Transaction id lives on the PaymentIntent (expanded above)
  const paymentIntent = checkoutSession.payment_intent
  const transactionId =
    typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id

  const amount = checkoutSession.amount_total
  const currency = checkoutSession.currency
  const email = checkoutSession.customer_details?.email
  const customerName = checkoutSession.customer_details?.name
  const paidAt = checkoutSession.created
  const status = checkoutSession.payment_status

  let lineItems: {
    description: string | null
    quantity: number | null
    amount_total: number | null
  }[] = []
  try {
    const items = await stripe.checkout.sessions.listLineItems(sessionId, {
      limit: 10,
    })
    lineItems = items.data
  } catch {
    lineItems = []
  }

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#08080c] text-white">
      {/* Top Bar */}
      <header className="flex h-14 w-full items-center justify-between gap-3 border-b border-white/[0.07] px-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[#8b85ff]" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight">HireLoop</span>
        </Link>

        <span className="flex items-center gap-1.5 text-[11px] text-neutral-500">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Secure Checkout
        </span>
      </header>

      {/* Main Content */}
      <main className="w-full flex-1 px-3.5 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto w-full max-w-lg">
          <div className="rounded-xl border border-white/[0.08] bg-[#111117] p-5 sm:p-8">
            {/* Success Icon + Message */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/30">
                <Check
                  className="h-7 w-7 text-emerald-400"
                  aria-hidden="true"
                />
              </div>

              <h1 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                Payment successful!
              </h1>
              <p className="mt-1.5 text-sm text-neutral-400">
                Thanks{customerName ? `, ${customerName}` : ""} for your
                purchase! A confirmation email will be sent to{" "}
                <span className="text-neutral-200">
                  {email ?? "your email address"}
                </span>
                .
              </p>
            </div>

            {/* Amount Paid */}
            <div className="mt-6 rounded-lg border border-white/[0.08] bg-[#08080c] px-4 py-3.5 text-center">
              <p className="text-xs text-neutral-400">Amount paid</p>
              <p className="mt-1 text-2xl font-bold tracking-tight">
                {formatAmount(amount, currency)}
              </p>
            </div>

            {/* Transaction Details */}
            <dl className="mt-5 space-y-3 text-sm">
              {/* Transaction ID — from payment_intent.id */}
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-neutral-400">Transaction ID</dt>
                <dd className="flex min-w-0 items-center gap-1.5">
                  <code className="truncate font-mono text-xs text-[#8b85ff]">
                    {transactionId ?? "—"}
                  </code>
                  {transactionId ? (
                    <CopyButton value={transactionId} label="transaction ID" />
                  ) : null}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-neutral-400">Status</dt>
                <dd>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/25">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                      aria-hidden="true"
                    />
                    {status === "paid" ? "Paid" : status}
                  </span>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-neutral-400">Date</dt>
                <dd className="text-neutral-200">
                  {paidAt ? formatDate(paidAt) : "—"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-neutral-400">Email</dt>
                <dd className="min-w-0 truncate text-neutral-200">
                  {email ?? "—"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-neutral-400">Session ID</dt>
                <dd className="flex min-w-0 items-center gap-1.5">
                  <code className="truncate font-mono text-xs text-neutral-500">
                    {checkoutSession.id}
                  </code>
                  <CopyButton value={checkoutSession.id} label="session ID" />
                </dd>
              </div>
            </dl>

            {/* Purchased Items */}
            {lineItems.length > 0 ? (
              <div className="mt-5 border-t border-white/[0.07] pt-4">
                <p className="text-xs font-medium text-neutral-400">
                  Purchased
                </p>
                <ul className="mt-2.5 space-y-2">
                  {lineItems.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#08080c] px-3.5 py-2.5 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <CreditCard
                          className="h-3.5 w-3.5 shrink-0 text-[#8b85ff]"
                          aria-hidden="true"
                        />
                        <span className="truncate text-neutral-200">
                          {item.description ?? "Pro Plan"}
                          {item.quantity && item.quantity > 1
                            ? ` × ${item.quantity}`
                            : ""}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium text-neutral-200">
                        {formatAmount(item.amount_total, currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/"
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-transparent px-4 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Back to home
              </Link>
              <Link
                href="/browse-jobs"
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#8b85ff] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7b75ff]"
              >
                Browse jobs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Secure payment powered by Stripe
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
