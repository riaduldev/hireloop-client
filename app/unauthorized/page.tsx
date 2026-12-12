"use client"

import { useRouter } from "next/navigation"
import { ShieldAlert, ArrowLeft, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

const UnauthorizePage = () => {
  const router = useRouter()

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141418] p-6 text-center shadow-2xl sm:p-8">
        {/* Icon Badge */}
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10 text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </div>

        {/* Status Code */}
        <span className="inline-block rounded-full border border-[#5c53fe]/30 bg-[#5c53fe]/10 px-3 py-0.5 text-xs font-semibold tracking-wider text-[#a5a0ff] uppercase">
          403 · Access Denied
        </span>

        {/* Title & Description */}
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
          Unauthorized Access
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
          You don&apos;t have permission to view this page. Please check your
          account role or return to a permitted area.
        </p>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="w-full border-white/10 bg-transparent text-neutral-300 hover:bg-white/10 hover:text-white sm:w-auto"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>

          <Button
            onClick={() => router.push("/")}
            className="w-full bg-[#5c53fe] text-white hover:bg-[#4b42e8] sm:w-auto"
          >
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </div>
    </section>
  )
}

export default UnauthorizePage