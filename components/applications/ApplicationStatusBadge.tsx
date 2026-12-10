import { cn } from "@/lib/utils"
import { ApplicationStatus } from "@/types/jobs"

/** Statuses a recruiter can assign, in display order */
export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "Applied",
  "Review",
  "Interview",
  "Shortlisted",
  "Rejected",
  "Offered",
]

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Applied: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  Review: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  Shortlisted: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  Interview: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
  Offered: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  Rejected: "border-red-500/30 bg-red-500/10 text-red-400",
}

const STATUS_DOT: Record<ApplicationStatus, string> = {
  Applied: "bg-blue-400",
  Review: "bg-amber-400",
  Shortlisted: "bg-violet-400",
  Interview: "bg-cyan-400",
  Offered: "bg-emerald-400",
  Rejected: "bg-red-400",
}

/** Text color for form controls that show a status value */
export const getStatusTextClass = (status: ApplicationStatus) =>
  STATUS_STYLES[status]?.split(" ").find((cls) => cls.startsWith("text-")) ??
  "text-blue-400"

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus
}

export default function ApplicationStatusBadge({
  status,
}: ApplicationStatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Applied

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        style
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          STATUS_DOT[status] ?? STATUS_DOT.Applied
        )}
      />
      {status}
    </span>
  )
}
