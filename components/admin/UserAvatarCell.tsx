import { cn } from "@/lib/utils"
import { getInitials } from "@/lib/admin-utils"

interface UserAvatarCellProps {
  name?: string
  email?: string
  /** Hide the email line (e.g. when email has its own table column) */
  showEmail?: boolean
  className?: string
}

/** Initials avatar with user name + email, used in admin table rows */
export default function UserAvatarCell({
  name,
  email,
  showEmail = true,
  className,
}: UserAvatarCellProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1e1e29] text-xs font-semibold text-[#a5a0ff]">
        {getInitials(name || email)}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">
          {name || "Unknown"}
        </p>
        {showEmail && (
          <p className="mt-0.5 truncate text-xs text-neutral-500">
            {email || "No email"}
          </p>
        )}
      </div>
    </div>
  )
}
