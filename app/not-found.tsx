import Link from "next/link"
import { BriefcaseBusiness, House } from "lucide-react"

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="w-full max-w-lg text-center">
        {/* Oversized 404 mark */}
        <div className="relative inline-block">
          <span className="bg-linear-to-br from-[#8f88ff] to-[#5c53fe] bg-clip-text font-mono text-[7rem] leading-none font-bold tracking-tighter text-transparent select-none sm:text-[9rem]">
            404
          </span>
        </div>

        <div className="mx-auto mt-3 h-px w-24 bg-linear-to-r from-transparent via-[#5c53fe] to-transparent" />

        <h1 className="mt-8 text-2xl font-bold tracking-tight sm:text-3xl">
          Page not found
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
          The page you&apos;re looking for doesn&apos;t exist, or it may have
          been moved. Let&apos;s get you back on track.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#5c53fe] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4b42e8]"
          >
            <House className="mr-2 h-4 w-4" />
            Back to Home
          </Link>

          <Link
            href="/browse-jobs"
            className="inline-flex h-10 items-center justify-center rounded-md border border-white/15 bg-[#1a1a22] px-5 text-sm font-medium text-neutral-200 transition-colors hover:border-[#5c53fe]/50 hover:bg-[#5c53fe]/15 hover:text-white"
          >
            <BriefcaseBusiness className="mr-2 h-4 w-4" />
            Browse Jobs
          </Link>
        </div>
      </div>
    </main>
  )
}
