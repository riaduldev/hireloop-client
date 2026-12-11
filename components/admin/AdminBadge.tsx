import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type BadgeTone =
  | "violet"
  | "emerald"
  | "blue"
  | "amber"
  | "red"
  | "neutral"

export const BADGE_TONES: Record<BadgeTone, string> = {
  violet: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  red: "border-red-500/30 bg-red-500/10 text-red-400",
  neutral: "border-white/10 bg-white/5 text-neutral-400",
}

interface AdminBadgeProps {
  children: ReactNode
  tone?: BadgeTone
}

export default function AdminBadge({
  children,
  tone = "neutral",
}: AdminBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize",
        BADGE_TONES[tone]
      )}
    >
      {children}
    </span>
  )
}
