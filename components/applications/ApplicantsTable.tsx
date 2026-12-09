import ApplicationStatusBadge from "@/components/applications/ApplicationStatusBadge"
import { ApplicationData } from "@/types/jobs"
import { PublicUserProfile } from "@/lib/api/users"

interface ApplicantsTableProps {
  applications: ApplicationData[]
  /** Map of applicantId -> public profile (name/email) */
  applicantMap: Record<string, PublicUserProfile>
}

const getInitial = (name?: string) => name?.trim()?.charAt(0)?.toUpperCase() || "?"

const formatDate = (date?: string) => {
  if (!date) return "N/A"

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return "N/A"

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function ApplicantsTable({
  applications,
  applicantMap,
}: ApplicantsTableProps) {
  return (
    <>
      {/* Mobile & Tablet Compact Card View */}
      <div className="divide-y divide-white/10 lg:hidden">
        {applications.map((app, index) => {
          const applicantId = String(app.applicantId ?? app.userId ?? index)
          const profile = applicantMap[applicantId] ?? {}
          const name = profile.name || "Unknown applicant"

          return (
            <div
              key={`${app.jobId}-${applicantId}`}
              className="p-3.5 transition-colors hover:bg-[#191921] sm:p-4"
            >
              {/* Card Header */}
              <div className="mb-2.5 flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-xs font-semibold text-[#8f88ff]">
                    {getInitial(profile.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {name}
                    </p>
                    <p className="truncate text-xs text-neutral-400">
                      {profile.email || "No email"}
                    </p>
                  </div>
                </div>

                <ApplicationStatusBadge status={app.status} />
              </div>

              {/* Mini Table Structure */}
              <div className="overflow-hidden rounded-lg border border-white/10 bg-[#101015] text-xs">
                <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                  <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                    Location
                  </span>
                  <span className="truncate px-2.5 py-1.5 text-neutral-200">
                    {app.location || "N/A"}
                  </span>
                </div>

                <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                  <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                    Salary
                  </span>
                  <span className="truncate px-2.5 py-1.5 text-neutral-200">
                    {app.salary || "Not specified"}
                  </span>
                </div>

                <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-b border-white/10">
                  <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                    Work Mode
                  </span>
                  <span className="truncate px-2.5 py-1.5 text-neutral-200">
                    {app.workMode || "N/A"}
                  </span>
                </div>

                <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10">
                  <span className="bg-[#181820] px-2.5 py-1.5 font-medium text-neutral-400">
                    Applied
                  </span>
                  <span className="px-2.5 py-1.5 text-neutral-200">
                    {formatDate(app.appliedAt)}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Desktop Table View */}
      <div className="hidden w-full overflow-x-auto lg:block">
        <table className="w-full text-left">
          <thead className="bg-[#1b1b22]">
            <tr className="border-b border-white/10">
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Applicant
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Location
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Salary
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Work Mode
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Applied
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {applications.map((app, index) => {
              const applicantId = String(app.applicantId ?? app.userId ?? index)
              const profile = applicantMap[applicantId] ?? {}
              const name = profile.name || "Unknown applicant"

              return (
                <tr
                  key={`${app.jobId}-${applicantId}`}
                  className="transition-colors hover:bg-[#191922]"
                >
                  {/* Applicant */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-sm font-semibold text-[#8f88ff]">
                        {getInitial(profile.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-neutral-400">
                          {profile.email || "No email"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Location */}
                  <td className="px-5 py-3.5 text-sm whitespace-nowrap text-neutral-200">
                    {app.location || "N/A"}
                  </td>

                  {/* Salary */}
                  <td className="px-5 py-3.5 text-sm whitespace-nowrap text-neutral-200">
                    {app.salary || "Not specified"}
                  </td>

                  {/* Work Mode */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="inline-flex rounded-md border border-white/10 bg-[#20202b] px-2.5 py-1 text-xs font-medium text-neutral-200">
                      {app.workMode || "N/A"}
                    </span>
                  </td>

                  {/* Applied Date */}
                  <td className="px-5 py-3.5 text-sm whitespace-nowrap text-neutral-200">
                    {formatDate(app.appliedAt)}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <ApplicationStatusBadge status={app.status} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
