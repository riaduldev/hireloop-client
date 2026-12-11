import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface AdminStatePanelProps {
  icon: LucideIcon
  title: string
  message?: string
  action?: ReactNode
  loading?: boolean
  compact?: boolean
}

export default function AdminStatePanel({
  icon: Icon,
  title,
  message,
  action,
  loading = false,
  compact = false,
}: AdminStatePanelProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-4 text-center",
        compact ? "min-h-[180px]" : "min-h-[300px]"
      )}
    >
      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#5c53fe] border-t-transparent" />
      ) : (
        <Icon className="mb-3 size-10 text-neutral-500" />
      )}

      <p className="text-sm font-semibold text-white">{title}</p>

      {message && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-400">
          {message}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
