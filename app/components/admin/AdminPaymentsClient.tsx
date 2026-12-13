"use client"

import { useEffect, useMemo, useState } from "react"
import { CreditCard } from "lucide-react"

import AdminBadge, { BadgeTone } from "@/components/admin/AdminBadge"
import AdminDataTable, { AdminColumn } from "@/components/admin/AdminDataTable"
import AdminPageHeader from "@/components/admin/AdminPageHeader"
import AdminSearchInput from "@/components/admin/AdminSearchInput"
import AdminStatePanel from "@/components/admin/AdminStatePanel"
import { Button } from "@/components/ui/button"
import { getPayments } from "@/lib/api/admin"
import { formatDate, getInitials } from "@/lib/format"
import { PaymentRecord } from "@/types/admin"

type StatusFilter = "all" | "paid" | "other"

const isPaid = (payment: PaymentRecord) =>
  String(payment.payment_status ?? payment.status ?? "").toLowerCase() ===
  "paid"

export default function AdminPaymentsClient() {
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const data = await getPayments()
        if (isMounted) setPayments(data)
      } catch (err) {
        console.error("Failed to load payments:", err)
        if (isMounted) setError("Failed to load payments. Please try again.")
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        `${payment.customer_email ?? ""} ${payment.sessionId ?? ""} ${
          payment.userId ?? ""
        }`
          .toLowerCase()
          .includes(query)

      const matchesStatus =
        statusFilter === "all" || (statusFilter === "paid") === isPaid(payment)

      return matchesSearch && matchesStatus
    })
  }, [payments, search, statusFilter])

  const paidCount = payments.filter(isPaid).length

  const columns: AdminColumn<PaymentRecord>[] = [
    {
      header: "Customer",
      cell: (payment) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-xs font-semibold text-[#a5a0ff]">
            {getInitials(payment.customer_email)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {payment.customer_email || "Unknown customer"}
            </p>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              {payment.userId || "No user id"}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Status",
      cell: (payment) => {
        const paid = isPaid(payment)
        const tone: BadgeTone = paid ? "emerald" : "amber"
        return (
          <AdminBadge tone={tone}>
            {String(payment.payment_status ?? payment.status ?? "Unknown")}
          </AdminBadge>
        )
      },
    },
    {
      header: "Date",
      cell: (payment) => formatDate(payment.payment_date),
    },
    {
      header: "Session ID",
      cell: (payment) => (
        <span className="block truncate font-mono text-xs text-neutral-400">
          {payment.sessionId || "—"}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      header: "Payment Intent",
      cell: (payment) => (
        <span className="block truncate font-mono text-xs text-neutral-400">
          {payment.payment_intent || "—"}
        </span>
      ),
      hideOnMobile: true,
    },
  ]

  return (
    <section className="min-h-screen bg-[#0a0a0f] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full">
        <AdminPageHeader
          title="Payments"
          description="Checkout records verified through Stripe."
        />

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-5">
            <p className="text-xs font-medium text-neutral-400">
              Total Payments
            </p>
            <p className="mt-2 text-2xl font-bold sm:text-3xl">
              {payments.length.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#141418] p-4 sm:p-5">
            <p className="text-xs font-medium text-neutral-400">
              Successful Payments
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-400 sm:text-3xl">
              {paidCount.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141418]">
          <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <AdminSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search email, session or user..."
              />

              <select
                aria-label="Filter payments by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="h-9 w-full cursor-pointer rounded-md border border-white/10 bg-[#101015] px-3 text-sm text-neutral-200 focus:border-[#5c53fe]/60 focus:outline-none sm:w-36"
              >
                <option value="all" className="bg-[#20202b] text-white">
                  All statuses
                </option>
                <option value="paid" className="bg-[#20202b] text-white">
                  Paid
                </option>
                <option value="other" className="bg-[#20202b] text-white">
                  Other
                </option>
              </select>
            </div>

            <p className="text-xs text-neutral-400">
              {filtered.length} {filtered.length === 1 ? "record" : "records"}
            </p>
          </div>

          {loading && (
            <AdminStatePanel
              icon={CreditCard}
              title="Loading payments..."
              loading
            />
          )}

          {!loading && error && (
            <AdminStatePanel
              icon={CreditCard}
              title="Couldn't load payments"
              message={error}
              action={
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-[#5c53fe] text-white hover:bg-[#4b42e8]"
                >
                  Try Again
                </Button>
              }
            />
          )}

          {!loading && !error && filtered.length === 0 && (
            <AdminStatePanel
              icon={CreditCard}
              title="No payments found"
              message="Payments will appear here after a checkout is completed."
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <AdminDataTable
              columns={columns}
              rows={filtered}
              rowKey={(payment, index) =>
                String(payment._id ?? payment.sessionId ?? index)
              }
            />
          )}
        </div>
      </div>
    </section>
  )
}
