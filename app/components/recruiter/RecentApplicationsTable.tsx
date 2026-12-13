import Link from "next/link"
import { Inbox } from "lucide-react"

import ApplicationStatusBadge from "@/components/applications/ApplicationStatusBadge"
import UserAvatar from "@/components/dashboard/UserAvatar"
import type { RecentApplication } from "@/lib/actions/recruiter-dashboard"

const COLUMNS = [
  "Candidate Name",
  "Role",
  "Date Applied",
  "Work Mode",
  "Status",
] as const

interface RecentApplicationsTableProps {
  applications: RecentApplication[]
  hasJobs: boolean
}

function EmptyApplications({ hasJobs }: { hasJobs: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <Inbox className="size-9 text-neutral-600" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-[#ededef]">
        No applications yet
      </p>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-400">
        {hasJobs
          ? "Applications will appear here as soon as candidates apply to your jobs."
          : "Post your first job to start receiving applications from candidates."}
      </p>

      <Link
        href={
          hasJobs
            ? "/dashboard/recruiter/jobs"
            : "/dashboard/recruiter/jobs/new"
        }
        className="mt-5 inline-flex h-9 items-center rounded-lg bg-white px-4 text-xs font-semibold text-[#0b0b0c] transition-colors hover:bg-neutral-200"
      >
        {hasJobs ? "Manage jobs" : "Post a job"}
      </Link>
    </div>
  )
}

/** Recent applications list: table on desktop, stacked cards on mobile. */
export default function RecentApplicationsTable({
  applications,
  hasJobs,
}: RecentApplicationsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#141418] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
      {applications.length === 0 ? (
        <EmptyApplications hasJobs={hasJobs} />
      ) : (
        <>
          {/* Desktop & tablet table */}
          <div className="hidden w-full overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Recently received applications
              </caption>
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#1a1a1f] text-[11px] font-medium text-[#6e6e78]">
                  {COLUMNS.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="px-5 py-3.5 whitespace-nowrap"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {applications.map((application) => (
                  <tr
                    key={application.id}
                    className="transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <UserAvatar
                        name={application.applicantName}
                        email={application.applicantEmail}
                        image={application.applicantImage}
                      />
                    </td>
                    <td className="px-5 py-4 text-sm text-[#a0a0ab]">
                      {application.role}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-[#a0a0ab]">
                      {application.appliedAtLabel}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-[#a0a0ab]">
                      {application.workMode}
                    </td>
                    <td className="px-5 py-4">
                      <ApplicationStatusBadge status={application.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-white/[0.06] md:hidden">
            {applications.map((application) => (
              <li key={application.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <UserAvatar
                    name={application.applicantName}
                    email={application.applicantEmail}
                    image={application.applicantImage}
                  />
                  <ApplicationStatusBadge status={application.status} />
                </div>

                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div className="min-w-0">
                    <dt className="text-neutral-500">Role</dt>
                    <dd className="mt-0.5 truncate text-[#a0a0ab]">
                      {application.role}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-neutral-500">Applied</dt>
                    <dd className="mt-0.5 truncate text-[#a0a0ab]">
                      {application.appliedAtLabel}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-neutral-500">Work Mode</dt>
                    <dd className="mt-0.5 truncate text-[#a0a0ab]">
                      {application.workMode}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
