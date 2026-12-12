import { ChevronDown } from "lucide-react"

import ApplicationStatusBadge, {
  APPLICATION_STATUSES,
  getStatusTextClass,
} from "@/components/applications/ApplicationStatusBadge"
import { cn } from "@/lib/utils"
import { ApplicationData, ApplicationStatus } from "@/types/jobs"
import type { PublicUserProfile } from "@/types/admin"

interface ApplicantsTableProps {
  applications: ApplicationData[]
  /** Map of applicantId -> public profile (name/email) */
  applicantMap: Record<string, PublicUserProfile>
  onStatusChange: (applicationId: string, status: ApplicationStatus) => void
  /** Application currently being saved (disables its control) */
  updatingId?: string | null
}

interface StatusSelectProps {
  application: ApplicationData
  applicantName: string
  updating: boolean
  onStatusChange: (applicationId: string, status: ApplicationStatus) => void
}

function StatusSelect({
  application,
  applicantName,
  updating,
  onStatusChange,
}: StatusSelectProps) {
  const applicationId = application._id ?? ""

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label={`Change status for ${applicantName}`}
        value={application.status}
        disabled={updating || !applicationId}
        onChange={(event) =>
          onStatusChange(applicationId, event.target.value as ApplicationStatus)
        }
        className={cn(
          "cursor-pointer appearance-none rounded-md border border-white/10 bg-[#20202b] py-1.5 pr-7 pl-2.5 text-xs font-medium transition-colors outline-none hover:border-[#5c53fe]/50 focus:border-[#5c53fe]/70 disabled:cursor-not-allowed disabled:opacity-50",
          getStatusTextClass(application.status)
        )}
      >
        {APPLICATION_STATUSES.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[#20202b] text-white"
          >
            {status}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-neutral-500" />
    </div>
  )
}

const getInitial = (name?: string) =>
  name?.trim()?.charAt(0)?.toUpperCase() || "?"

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
  onStatusChange,
  updatingId,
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

                <div className="grid grid-cols-[105px_1fr] divide-x divide-white/10 border-t border-white/10">
                  <span className="bg-[#181820] px-2.5 py-2 font-medium text-neutral-400">
                    Update Status
                  </span>
                  <span className="px-2.5 py-1.5">
                    <StatusSelect
                      application={app}
                      applicantName={name}
                      updating={updatingId === String(app._id ?? "")}
                      onStatusChange={onStatusChange}
                    />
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
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Update Status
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

                  {/* Recruiter status update */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <StatusSelect
                      application={app}
                      applicantName={name}
                      updating={updatingId === String(app._id ?? "")}
                      onStatusChange={onStatusChange}
                    />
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
