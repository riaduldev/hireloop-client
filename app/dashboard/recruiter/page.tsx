import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, Plus } from "lucide-react"

const RecruiterDashboardPage = () => {
  return (
    <main className="min-h-screen bg-[#08080c] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Recruiter Dashboard
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Create and manage your job listings from one place.
          </p>
        </header>

        <section
          aria-label="Recruiter actions"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Link
            href="/dashboard/recruiter/jobs/new"
            className="group flex min-h-40 flex-col justify-between rounded-2xl border border-white/10 bg-[#111117] p-5 transition-colors hover:border-[#5c53fe]/50 hover:bg-[#14141c] sm:p-6"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#5c53fe]/15 text-[#aaa5ff]">
              <Plus className="size-5" aria-hidden="true" />
            </span>
            <span className="mt-6 flex items-end justify-between gap-4">
              <span>
                <span className="block font-semibold text-white">
                  Post a job
                </span>
                <span className="mt-1 block text-sm text-neutral-400">
                  Publish a new opening for candidates.
                </span>
              </span>
              <ArrowUpRight
                className="size-5 shrink-0 text-neutral-500 transition-colors group-hover:text-[#aaa5ff]"
                aria-hidden="true"
              />
            </span>
          </Link>

          <Link
            href="/dashboard/recruiter/jobs"
            className="group flex min-h-40 flex-col justify-between rounded-2xl border border-white/10 bg-[#111117] p-5 transition-colors hover:border-[#5c53fe]/50 hover:bg-[#14141c] sm:p-6"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#5c53fe]/15 text-[#aaa5ff]">
              <BriefcaseBusiness className="size-5" aria-hidden="true" />
            </span>
            <span className="mt-6 flex items-end justify-between gap-4">
              <span>
                <span className="block font-semibold text-white">
                  Manage jobs
                </span>
                <span className="mt-1 block text-sm text-neutral-400">
                  Review, update, or remove job listings.
                </span>
              </span>
              <ArrowUpRight
                className="size-5 shrink-0 text-neutral-500 transition-colors group-hover:text-[#aaa5ff]"
                aria-hidden="true"
              />
            </span>
          </Link>
        </section>
      </div>
    </main>
  )
}

export default RecruiterDashboardPage
