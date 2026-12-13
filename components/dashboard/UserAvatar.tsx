import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/format"
import { cn } from "@/lib/utils"

interface UserAvatarProps {
  name?: string
  email?: string
  image?: string
  /** Show the email below the name. */
  showEmail?: boolean
  className?: string
}

/** Compact avatar + identity block used in dashboard tables. */
export default function UserAvatar({
  name,
  email,
  image,
  showEmail = true,
  className,
}: UserAvatarProps) {
  const displayName = name?.trim() || "Unknown applicant"

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <Avatar className="size-8 border border-white/10">
        <AvatarImage src={image} alt={displayName} />
        <AvatarFallback className="bg-[#222228] text-[11px] font-semibold text-[#8f88ff]">
          {getInitials(displayName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[#ededef]">
          {displayName}
        </p>
        {showEmail && email ? (
          <p className="truncate text-xs text-neutral-500">{email}</p>
        ) : null}
      </div>
    </div>
  )
}
