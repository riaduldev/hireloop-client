"use client"

import { cn } from "@/lib/utils"
import type { UserRole } from "@/lib/actions/sidebar-config"

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "seeker", label: "Seeker" },
  { value: "recruiter", label: "Recruiter" },
  { value: "admin", label: "Admin" },
]

/** Active-segment colors, matching the role tones in AdminBadge */
const ACTIVE_STYLES: Record<UserRole, string> = {
  seeker: "bg-blue-500/15 text-blue-400",
  recruiter: "bg-violet-500/15 text-violet-400",
  admin: "bg-amber-500/15 text-amber-400",
}

interface RoleToggleProps {
  /** Current role; omit when the user has none assigned (no segment active) */
  value?: UserRole
  onChange: (role: UserRole) => void
  disabled?: boolean
  className?: string
  "aria-label"?: string
}

/**
 * Pill segmented control for switching a user's role.
 * Pure UI — persistence is handled by the caller's onChange.
 */
export default function RoleToggle({
  value,
  onChange,
  disabled = false,
  className,
  "aria-label": ariaLabel = "Change user role",
}: RoleToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-white/10 bg-[#101015] p-1",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      {ROLE_OPTIONS.map((option) => {
        const isActive = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => !isActive && onChange(option.value)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap capitalize transition-colors",
              "focus-visible:ring-2 focus-visible:ring-[#5c53fe]/60 focus-visible:outline-none",
              "disabled:cursor-not-allowed",
              isActive
                ? ACTIVE_STYLES[option.value]
                : "text-neutral-400 hover:text-white"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
